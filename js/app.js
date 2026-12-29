'use strict';

/* ---------- Utilidades ---------- */

const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const formatar = (iso, opcoes = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(iso + 'T00:00').toLocaleDateString('pt-BR', opcoes);

const TRACOS = {
  inicio: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  resumo: '<path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h4"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.140 12.940a7 7 0 0 0 0-1.880l2-1.580-1.900-3.300-2.400 1a7 7 0 0 0-1.600-1L14.800 3.600h-3.900l-.400 2.600a7 7 0 0 0-1.600 1l-2.400-1-1.900 3.300 2 1.580a7 7 0 0 0 0 1.880l-2 1.580 1.900 3.300 2.400-1a7 7 0 0 0 1.600 1l.400 2.600h3.900l.400-2.600a7 7 0 0 0 1.600-1l2.400 1 1.900-3.300z"/>',
  consulta: '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>',
  exame: '<path d="M9 3h6M10 3v6.500L5 18.500A1.700 1.700 0 0 0 6.500 21h11a1.700 1.700 0 0 0 1.500-2.500L14 9.500V3M7.500 15h9"/>',
  medicamento: '<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9.200 9.200l5.600 5.600"/>',
  vacina: '<path d="M17 3l4 4M19 5l-3 3M13.500 5.500l5 5M15 7l-8.500 8.500V17.500h2L17 9M6.500 17.500L3 21M10 12l2 2"/>',
  cirurgia: '<path d="M20.500 3.500L10.500 13.500l3.500 3.500c4.500-3.500 6.500-8 6.500-13.500zM10.500 13.500l-7 7"/>',
  medico: '<path d="M6 3H4.500v5a4.500 4.500 0 0 0 9 0V3H12M9 12.500V15a5.500 5.500 0 0 0 11 0v-2.500"/><circle cx="20" cy="10.500" r="2"/>',
  cartao: '<path d="M3 6h18v12H3zM3 10h18M6.500 14.500h4"/>',
  telefone: '<path d="M5 3.500h4l1.500 5-2.300 1.700a12 12 0 0 0 5.600 5.600l1.700-2.300 5 1.500v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5A1.500 1.500 0 0 1 5 3.500z"/>',
  espera: '<path d="M7 3h10M7 21h10M8 3v3.500c0 2.500 4 4 4 5.500s-4 3-4 5.500V21M16 3v3.500c0 2.500-4 4-4 5.500s4 3 4 5.500V21"/>',
  certo: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  agenda: '<path d="M4 6h16v14H4zM4 10.500h16M8 3v4M16 3v4"/>',
  alerta: '<path d="M12 4L2.500 20h19zM12 10v4.500M12 17.300h.01"/>',
  pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>',
  camera: '<path d="M3 7.500h4L8.500 5h7L17 7.500h4V19H3z"/><circle cx="12" cy="13" r="3.500"/>',
  clipe: '<path d="M19 11l-7.500 7.500a4.600 4.600 0 0 1-6.500-6.500L13 4a3 3 0 0 1 4.300 4.300l-8 8a1.500 1.500 0 0 1-2.100-2.100L14 7.500"/>',
  voltar: '<path d="M15 5l-7 7 7 7"/>',
  seta: '<path d="M9 5l7 7-7 7"/>',
  busca: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
};
const icone = nome => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${TRACOS[nome]}</svg>`;

/* ---------- Situação do exame: pedido > realizado > com resultado ----------
   Exames da versão anterior não têm situação; ficam fora das pendências até a pessoa informar. */

const SITUACOES = {
  pedido: { rotulo: 'Pedido', explica: 'Ainda não fiz', marca: 'Por fazer', data: 'Data do pedido' },
  realizado: { rotulo: 'Realizado', explica: 'Espero o resultado', marca: 'Aguardando resultado', data: 'Data da realização' },
  resultado: { rotulo: 'Com resultado', explica: 'Já recebi', marca: 'Com resultado', data: 'Data da realização' },
};

/* ---------- Tipo de exame: identificado pelo nome, a menos que a pessoa escolha ----------
   A ordem importa: "sangue oculto nas fezes" é de fezes e "ecocardiograma" é do coração. */

const TIPOS_EXAME = {
  urina: { rotulo: 'Urina e fezes', termos: /\burin|\beas\b|urocultura|\bfezes|fecal|parasitologic|coprocultura/ },
  coracao: { rotulo: 'Coração e pressão', termos: /cardio|\becg\b|\bmapa\b|\bmrpa\b|holter|ergometric|teste de esforco|cateterismo|coronari/ },
  endoscopia: { rotulo: 'Endoscopia', termos: /endoscopia|colonoscopia|retossigmoidoscopia|broncoscopia/ },
  imagem: { rotulo: 'Imagem', termos: /raios? ?-?x\b|\brx\b|radiografia|ultra-?s+(om|onografia)|\busg?\b|ecografia|tomografia|ressonancia|mamografia|densitometria|cintilografia|doppler/ },
  olhos: { rotulo: 'Olhos', termos: /\bolhos?\b|retina|retinografia|tonometria|campo visual|campimetria|oftalm|acuidade visual/ },
  sangue: { rotulo: 'Sangue', termos: /sangue|sanguine|hemo(grama|globina|cultura)|glice|glicada|glicose|insulina|colesterol|lipid|triglicer|\btsh\b|\bt[34]\b|tireo|creatinina|ureia|acido urico|\btg[op]\b|gama ?gt|bilirrubina|ferritina|\bferro\b|vitamina|\bpsa\b|sodio|potassio|calcio|magnesio|\bpcr\b|proteina c|\bvhs\b|coagul|\binr\b|\bhcg\b|\bhiv\b|sifilis|vdrl|hepatite|sorologia|testosterona|estradiol|prolactina|cortisol/ },
  outros: { rotulo: 'Outros' },
};
const tipoPeloNome = nome => Object.keys(TIPOS_EXAME).find(t => TIPOS_EXAME[t].termos?.test(semAcento(nome ?? ''))) ?? 'outros';
const tipoDoExame = r => TIPOS_EXAME[r.categoria] ? r.categoria : tipoPeloNome(r.titulo);
const rotuloAutomatico = nome => 'Automático' + (nome?.trim() ? `: ${TIPOS_EXAME[tipoPeloNome(nome)].rotulo}` : ', pelo nome');

/* ---------- Tipos de registro: a definição gera formulário, detalhe e resumo ---------- */

const TIPOS = {
  consulta: {
    um: 'Consulta', varios: 'Consultas', novo: 'Nova consulta', vazio: 'Nenhuma consulta registrada',
    campos: [
      { id: 'medicoId', rotulo: 'Escolher de Meus Médicos', tipo: 'medico' },
      { id: 'titulo', rotulo: 'Especialidade ou motivo', dica: 'Ex.: Cardiologia', exigido: true },
      { id: 'data', rotulo: 'Data', tipo: 'date', exigido: true },
      { id: 'hora', rotulo: 'Horário', tipo: 'time' },
      { id: 'profissional', rotulo: 'Profissional' },
      { id: 'local', rotulo: 'Local' },
      { id: 'notas', rotulo: 'Orientações e anotações', tipo: 'area', dica: 'O que foi conversado, pedidos, retorno' },
    ],
  },
  exame: {
    um: 'Exame', varios: 'Exames', novo: 'Novo exame', vazio: 'Nenhum exame registrado',
    campos: [
      { id: 'titulo', rotulo: 'Nome do exame', dica: 'Ex.: Hemograma', exigido: true },
      { id: 'categoria', rotulo: 'Tipo de exame', tipo: 'categoria', sempre: true },
      { id: 'situacao', rotulo: 'Situação', tipo: 'situacao', exigido: true },
      { id: 'data', rotulo: 'Data', tipo: 'date', exigido: true },
      { id: 'agendadoPara', rotulo: 'Exame marcado para', tipo: 'date', soPedido: true },
      { id: 'consultaId', rotulo: 'Pedido na consulta', tipo: 'consulta' },
      { id: 'profissional', rotulo: 'Pedido por' },
      { id: 'local', rotulo: 'Laboratório ou hospital' },
      { id: 'notas', rotulo: 'Resultado e observações', tipo: 'area' },
    ],
  },
  medicamento: {
    um: 'Remédio', varios: 'Remédios', novo: 'Novo remédio', vazio: 'Nenhum remédio registrado',
    campos: [
      { id: 'titulo', rotulo: 'Nome e concentração', dica: 'Ex.: Losartana 50 mg', exigido: true },
      { id: 'dose', rotulo: 'Como tomar', dica: 'Ex.: 1 comprimido pela manhã' },
      { id: 'motivo', rotulo: 'Motivos do uso', tipo: 'area', dica: 'Ex.: Controle da pressão alta', sempre: true },
      { id: 'data', rotulo: 'Início', tipo: 'date', exigido: true },
      { id: 'emUso', rotulo: 'Estou usando atualmente', tipo: 'checkbox' },
      { id: 'profissional', rotulo: 'Receitado por' },
      { id: 'notas', rotulo: 'Observações', tipo: 'area' },
    ],
  },
  vacina: {
    um: 'Vacina', varios: 'Vacinas', novo: 'Nova vacina', vazio: 'Nenhuma vacina registrada',
    campos: [
      { id: 'titulo', rotulo: 'Vacina', dica: 'Ex.: Influenza (gripe)', exigido: true },
      { id: 'data', rotulo: 'Data', tipo: 'date', exigido: true },
      { id: 'dose', rotulo: 'Dose', dica: 'Ex.: 2ª dose' },
      { id: 'local', rotulo: 'Local de aplicação' },
      { id: 'notas', rotulo: 'Lote e observações', tipo: 'area' },
    ],
  },
  cirurgia: {
    um: 'Cirurgia', varios: 'Cirurgias', novo: 'Nova cirurgia', vazio: 'Nenhuma cirurgia registrada',
    campos: [
      { id: 'titulo', rotulo: 'Cirurgia ou procedimento', dica: 'Ex.: Retirada da vesícula', exigido: true },
      { id: 'data', rotulo: 'Data', tipo: 'date', exigido: true },
      { id: 'hora', rotulo: 'Horário', tipo: 'time' },
      { id: 'motivo', rotulo: 'Motivos da cirurgia', tipo: 'area', sempre: true },
      { id: 'profissional', rotulo: 'Cirurgião ou cirurgiã' },
      { id: 'local', rotulo: 'Hospital ou clínica' },
      { id: 'notas', rotulo: 'Observações e recuperação', tipo: 'area', dica: 'Anestesia, próteses ou implantes, complicações, cuidados' },
    ],
  },
};

const CAMPOS_PERFIL = [
  { id: 'nome', rotulo: 'Nome', exigido: true },
  { id: 'nascimento', rotulo: 'Data de nascimento', tipo: 'date' },
  { id: 'sangue', rotulo: 'Tipo sanguíneo', tipo: 'select', opcoes: ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  { id: 'alergias', rotulo: 'Alergias', dica: 'Ex.: Dipirona, látex' },
  { id: 'condicoes', rotulo: 'Condições de saúde', tipo: 'lista', recolhe: true, adicionar: 'Adicionar condição',
    sub: [{ id: 'nome', rotulo: 'Condição', dica: 'Ex.: Hipertensão' },
      { id: 'atencao', rotulo: 'Destacar no início', tipo: 'checkbox' }] },
  { id: 'implantes', rotulo: 'Implantes e dispositivos', tipo: 'lista', recolhe: true, adicionar: 'Adicionar implante',
    dica: 'Marca-passo, prótese, stent, DIU, aparelho auditivo',
    sub: [{ id: 'nome', rotulo: 'Implante', dica: 'Ex.: Marca-passo' }, { id: 'detalhe', rotulo: 'Ano ou detalhe', dica: 'Ex.: 2019' }] },
  { id: 'familia', rotulo: 'Histórico familiar', tipo: 'lista', recolhe: true, adicionar: 'Adicionar familiar',
    dica: 'Doenças de pais, irmãos, avós e filhos',
    sub: [{ id: 'parente', rotulo: 'Parentesco', dica: 'Ex.: Mãe' }, { id: 'nome', rotulo: 'Condição', dica: 'Ex.: Diabetes' }] },
  { id: 'convenios', rotulo: 'Convênios e SUS', tipo: 'lista', adicionar: 'Adicionar convênio',
    sub: [{ id: 'nome', rotulo: 'Convênio', dica: 'Ex.: SUS' }, { id: 'numero', rotulo: 'Número do cartão' }] },
  { id: 'contatos', rotulo: 'Contatos de emergência', tipo: 'lista', adicionar: 'Adicionar contato',
    sub: [{ id: 'nome', rotulo: 'Nome', dica: 'Ex.: Rafael' }, { id: 'parentesco', rotulo: 'Parentesco', dica: 'Ex.: Filho' }, { id: 'telefone', rotulo: 'Telefone', tipo: 'tel' }] },
];

// As partes do perfil, cada uma com seus campos de CAMPOS_PERFIL
const PARTES_PERFIL = [
  { id: 'basico', rotulo: 'Dados básicos', icone: 'pessoa', campos: ['nome', 'nascimento', 'sangue'] },
  { id: 'saude', rotulo: 'Minha saúde', icone: 'consulta', campos: ['alergias', 'condicoes', 'implantes', 'familia'],
    dica: 'O que um médico precisa saber antes de atender você.' },
  { id: 'convenios', rotulo: 'Convênios', icone: 'cartao', campos: ['convenios'] },
  { id: 'emergencia', rotulo: 'Emergência', icone: 'telefone', campos: ['contatos'],
    dica: 'Quem deve ser avisado se algo acontecer com você.' },
];

// Vale para qualquer profissional que acompanha a pessoa: dentista, nutricionista etc.
const CAMPOS_MEDICO = [
  { id: 'nome', rotulo: 'Nome', dica: 'Ex.: Dra. Lúcia Prado', exigido: true },
  { id: 'especialidade', rotulo: 'Especialidade', dica: 'Ex.: Cardiologia' },
  { id: 'local', rotulo: 'Local de atendimento', dica: 'Ex.: Clínica Central, sala 12' },
  { id: 'telefone', rotulo: 'Telefone', tipo: 'tel' },
  { id: 'registro', rotulo: 'CRM ou outro registro' },
  { id: 'notas', rotulo: 'Observações', tipo: 'area', dica: 'Ex.: atende às terças, aceita meu convênio' },
];

/* ---------- Estado ---------- */

let perfil = null;
let registros = [];
let busca = '';
const SEM_FILTRO = { periodo: '', de: '', ate: '', categoria: '' };
let filtroExame = { ...SEM_FILTRO };
let anexosForm = [];     // anexos do formulário aberto
let fotoPendente = null; // foto ou PDF incluído pelo botão "+", à espera do formulário
let formAlterado = false;
let urls = [];
let origem = '#/registros'; // tela de onde o detalhe foi aberto, para o Voltar
let trilha = [];              // detalhes abertos em sequência (consulta > exame)
let voltando = false;
const posicoes = {};        // rolagem de cada tela, restaurada ao voltar
const opcoesResumo = { periodo: '0', tipos: new Set(Dados.TIPOS_REGISTRO), imagens: false };

const urlDe = blob => {
  const u = URL.createObjectURL(blob);
  urls.push(u);
  return u;
};
const ehFuturo = r => r.data > Dados.dataISO() ||
  (r.data === Dados.dataISO() && r.hora > new Date().toTimeString().slice(0, 5));
const consultaDe = r => r.consultaId ? registros.find(c => c.id === r.consultaId && c.tipo === 'consulta') : undefined;
const examesDe = consulta => registros.filter(r => r.tipo === 'exame' && r.consultaId === consulta.id);
const medicoPorId = id => id ? perfil.medicos.find(m => m.id === id) : undefined;
const mesmoNome = (a, b) => semAcento((a ?? '').trim()) === semAcento((b ?? '').trim());
const medicoPorNome = nome => nome?.trim() ? perfil.medicos.find(m => mesmoNome(m.nome, nome)) : undefined;
const consultasDo = m => registros.filter(r => r.tipo === 'consulta' && r.medicoId === m.id);
const rotuloConsulta = c => [c.titulo, formatar(c.data), c.profissional].filter(Boolean).join(', ');
const destinoVoltar = () => trilha.at(-2) ?? origem;
const ehPendente = r => r.tipo === 'exame' && ['pedido', 'realizado'].includes(r.situacao);
const marcaDe = r => r.emUso ? 'Em uso' : exameMarcado(r) ? 'Marcado para ' + diaEMes(r.agendadoPara) : ehPendente(r) ? SITUACOES[r.situacao].marca : ehAgendado(r) ? 'Agendada' : '';
const observacaoResumo = r => marcaDe(r) ? ` (${marcaDe(r).toLowerCase()})` : '';
const ehAgendado = r => ['consulta', 'cirurgia', 'vacina'].includes(r.tipo) && ehFuturo(r);
const exameMarcado = r => r.situacao === 'pedido' && r.agendadoPara >= Dados.dataISO();
const diaEMes = iso => formatar(iso, { day: 'numeric', month: 'short' });

// Tudo o que ainda vai acontecer, do mais próximo ao mais distante
const compromissos = () => registros
  .filter(r => ehAgendado(r) || exameMarcado(r))
  .map(r => ({ r, data: exameMarcado(r) ? r.agendadoPara : r.data, hora: exameMarcado(r) ? '' : r.hora }))
  .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));

// Ocorrências por dia. Um mesmo exame pode aparecer no pedido, na data marcada e na realização.
function ocorrenciasPorDia() {
  const dias = new Map();
  const incluir = (data, r, rotulo) => {
    if (!data) return;
    if (!dias.has(data)) dias.set(data, []);
    dias.get(data).push({ r, rotulo });
  };
  for (const r of registros) {
    if (r.tipo === 'exame') {
      incluir(r.situacao === 'pedido' ? r.data : r.dataPedido, r, 'Exame pedido');
      if (r.situacao === 'pedido') incluir(r.agendadoPara, r, 'Exame marcado');
      else incluir(r.data, r, r.situacao ? 'Exame realizado' : 'Exame');
    } else if (r.tipo === 'medicamento') incluir(r.data, r, 'Início do remédio');
    else incluir(r.data, r, TIPOS[r.tipo].um + (ehAgendado(r) ? ' agendada' : ''));
  }
  dias.forEach(lista => lista.sort((a, b) => a.r.hora.localeCompare(b.r.hora)));
  return dias;
}
const tiposDoDia = lista => [...new Set((lista ?? []).map(o => o.r.tipo))];
const pontos = lista => `<span class="pontos">${tiposDoDia(lista).map(t => `<i class="t-${t}"></i>`).join('')}</span>`;
const rotuloDia = (iso, lista) => `${formatar(iso, { weekday: 'long', day: 'numeric', month: 'long' })}, ${
  lista ? lista.length + (lista.length === 1 ? ' ocorrência' : ' ocorrências') : 'sem ocorrências'}`;
const recentesPrimeiro = (a, b) => (b.data + b.hora).localeCompare(a.data + a.hora);

async function recarregar() {
  [perfil, registros] = await Promise.all([Dados.obterPerfil(), Dados.listar()]);
  registros.sort(recentesPrimeiro);
}

/* ---------- Peças de interface ---------- */

function avisar(texto) {
  const el = $('#aviso');
  el.textContent = texto;
  el.classList.add('visivel');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => el.classList.remove('visivel'), 3500);
}

const cabecalho = titulo => `
  <header class="topo">
    <h1>${esc(titulo)}</h1>
    <a class="avatar" href="#/perfil" aria-label="Perfil e informações pessoais">${icone('pessoa')}</a>
  </header>`;

const cabecalhoVoltar = (titulo, destino) => `
  <header class="topo">
    <a class="botao-icone" href="${destino}" data-voltar aria-label="Voltar">${icone('voltar')}</a>
    <h1>${esc(titulo)}</h1>
  </header>`;

function cartao(r) {
  const apoio = r.dose || r.profissional || r.local;
  const tipoExame = r.tipo === 'exame' && tipoDoExame(r); // "Outros" não acrescenta nada ao nome
  return `
    <a class="cartao t-${r.tipo}" href="#/registro/${esc(r.id)}">
      <span class="selo">${icone(r.tipo)}</span>
      <span class="cartao-texto">
        <strong>${esc(r.titulo)}${tipoExame && tipoExame !== 'outros' ? ` <span class="tipo-exame">(${TIPOS_EXAME[tipoExame].rotulo})</span>` : ''}</strong>
        ${apoio ? `<span>${esc(apoio)}</span>` : ''}
        <span class="cartao-data">${formatar(r.data)}
          ${r.anexos.length ? `<span class="tem-anexo">${icone('clipe')}${r.anexos.length}<span class="so-leitor"> anexo(s)</span></span>` : ''}
        </span>
        ${marcaDe(r) ? `<b class="marca">${marcaDe(r)}</b>` : ''}
      </span>
    </a>`;
}

let contadorItens = 0;
function itemLista(c, valor = {}) {
  const n = ++contadorItens;
  return `<div class="item-lista">
    ${c.sub.map(s => s.tipo === 'checkbox'
      ? `<label class="marcar"><input type="checkbox" data-sub="${s.id}" ${valor[s.id] ? 'checked' : ''}> ${s.rotulo}</label>`
      : `<div class="campo"><label for="i-${n}-${s.id}">${s.rotulo}</label>
      <input id="i-${n}-${s.id}" type="${s.tipo || 'text'}" data-sub="${s.id}" value="${esc(valor[s.id])}" ${s.dica ? `placeholder="${esc(s.dica)}"` : ''}></div>`).join('')}
    <button type="button" class="remover" data-acao="remover-item">Remover<span class="so-leitor"> de ${c.rotulo}</span></button>
  </div>`;
}

const nomeFamiliar = f => [f.parente, f.nome].filter(Boolean).join(': ');
const nomeImplante = i => [i.nome, i.detalhe && `(${i.detalhe})`].filter(Boolean).join(' ');
const previaLista = (c, itens) => itens.map({ familia: nomeFamiliar, implantes: nomeImplante }[c.id] ?? (i => i.nome)).join(', ') || c.dica || 'Nada informado';

function campo(c, valor) {
  if (c.recolhe) { // lista que abre e fecha; fechada, mostra o que já foi preenchido
    return `<details class="recolhida" data-lista="${c.id}"><summary><span><strong>${c.rotulo}</strong>
        <span class="previa">${esc(previaLista(c, valor))}</span></span>${icone('seta')}</summary>
      <div class="itens">${valor.map(v => itemLista(c, v)).join('')}</div>
      <button type="button" class="botao largo" data-acao="adicionar-item">${icone('mais')}${c.adicionar}</button></details>`;
  }
  if (c.tipo === 'lista') {
    return `<fieldset data-lista="${c.id}"><legend>${c.rotulo}</legend>
      <div class="itens">${(valor.length ? valor : [{}]).map(v => itemLista(c, v)).join('')}</div>
      <button type="button" class="botao largo" data-acao="adicionar-item">${icone('mais')}${c.adicionar}</button></fieldset>`;
  }
  const attrs = `id="c-${c.id}" name="${c.id}" ${c.exigido ? 'required' : ''} ${c.dica ? `placeholder="${esc(c.dica)}"` : ''}`;
  if (c.tipo === 'checkbox') {
    return `<label class="marcar"><input type="checkbox" name="${c.id}" ${valor ? 'checked' : ''}> ${c.rotulo}</label>`;
  }
  if (c.tipo === 'situacao') {
    return `<fieldset><legend>${c.rotulo} <small>(obrigatório)</small></legend><div class="situacoes">
      ${Object.entries(SITUACOES).map(([v, s]) => `<label><input type="radio" name="${c.id}" value="${v}" required ${v === valor ? 'checked' : ''}>
        <strong>${s.rotulo}</strong><span>${s.explica}</span></label>`).join('')}</div></fieldset>`;
  }
  let controle;
  if (c.tipo === 'area') controle = `<textarea ${attrs} rows="4">${esc(valor)}</textarea>`;
  else if (c.tipo === 'select') {
    controle = `<select ${attrs}>${c.opcoes.map(o =>
      `<option value="${o}" ${o === valor ? 'selected' : ''}>${o || 'Não informado'}</option>`).join('')}</select>`;
  } else if (c.tipo === 'categoria') {
    controle = `<select ${attrs}><option value="">${c.automatico}</option>${Object.entries(TIPOS_EXAME).map(([v, t]) =>
      `<option value="${v}" ${v === valor ? 'selected' : ''}>${t.rotulo}</option>`).join('')}</select>`;
  } else if (c.tipo === 'consulta') {
    controle = `<select ${attrs}><option value="">Sem vínculo</option>${registros.filter(r => r.tipo === 'consulta').map(r =>
      `<option value="${esc(r.id)}" ${r.id === valor ? 'selected' : ''}>${esc(rotuloConsulta(r))}</option>`).join('')}</select>`;
  } else if (c.tipo === 'medico') {
    if (!perfil.medicos.length) {
      return `<input type="hidden" name="${c.id}" value=""><p class="miudo">Cadastre quem atende você em Registros, Meus Médicos, para preencher as próximas consultas com um toque.</p>`;
    }
    controle = `<select ${attrs} data-anterior="${esc(valor)}"><option value="">Nenhum (preencher à mão)</option>${perfil.medicos.map(m =>
      `<option value="${esc(m.id)}" ${m.id === valor ? 'selected' : ''}>${esc([m.nome, m.especialidade].filter(Boolean).join(', '))}</option>`).join('')}</select>`;
  } else {
    controle = `<input type="${c.tipo || 'text'}" ${attrs} value="${esc(valor)}" ${c.tipo === 'date' ? `min="1900-01-01" max="${c.max || '2100-12-31'}"` : ''}>`;
  }
  return `<div class="campo" ${c.oculto ? 'hidden' : ''}><label for="c-${c.id}">${c.rotulo}${c.exigido ? ' <small>(obrigatório)</small>' : ''}</label>${controle}</div>`;
}

function lerCampo(form, c) {
  if (c.tipo === 'lista') {
    return $$(`[data-lista="${c.id}"] .item-lista`, form)
      .map(item => Object.fromEntries($$('[data-sub]', item).map(i => [i.dataset.sub, i.type === 'checkbox' ? i.checked : i.value.trim()])))
      .filter(item => Object.values(item).some(v => typeof v === 'string' && v));
  }
  const el = form.elements[c.id];
  return c.tipo === 'checkbox' ? el.checked : el.value.trim();
}
const lerForm = (form, campos) => Object.fromEntries(campos.map(c => [c.id, lerCampo(form, c)]));

function abrirDialogo(html, classe = '') {
  const d = $('#dialogo');
  d.className = classe;
  d.innerHTML = html;
  d.returnValue = '';
  if (!d.open) d.showModal();
  return d;
}

function confirmar(titulo, texto, acao) {
  const d = abrirDialogo(`
    <form method="dialog">
      <h2>${esc(titulo)}</h2><p>${esc(texto)}</p>
      <div class="acoes">
        <button class="botao" value="">Cancelar</button>
        <button class="botao perigo" value="sim">${esc(acao)}</button>
      </div>
    </form>`);
  return new Promise(ok => d.addEventListener('close', () => ok(d.returnValue === 'sim'), { once: true }));
}

function abrirInclusao(el) {
  const dia = el?.dataset.dia; // vindo da agenda
  abrirDialogo(`
    <h2>${dia ? `Adicionar em ${formatar(dia, { day: 'numeric', month: 'long' })}` : 'O que você quer guardar?'}</h2>
    ${dia ? '' : `<label class="foto-rapida">${icone('camera')}
      <span><strong>Fotografar um exame</strong><span>Tire a foto agora e complete os dados em seguida</span></span>
      <input type="file" accept="image/*" capture="environment" data-exame-rapido>
    </label>
    <label class="foto-rapida clara">${icone('resumo')}
      <span><strong>Enviar um PDF</strong><span>Exame ou laudo que já está no aparelho</span></span>
      <input type="file" accept="application/pdf,.pdf" data-exame-rapido>
    </label>`}
    <div class="grade-tipos">
      ${Object.entries(TIPOS).map(([t, d]) =>
        `<a class="escolha t-${t}" href="#/novo/${t}${dia ? '/' + dia : ''}"><span class="selo">${icone(t)}</span>${d.um}</a>`).join('')}
      ${dia ? '' : `<a class="escolha t-medico" href="#/novo-medico"><span class="selo">${icone('medico')}</span>Médico</a>`}
    </div>
    <form method="dialog"><button class="botao largo">Fechar</button></form>`, 'gaveta');
}

/* ---------- Telas ---------- */

const telas = {};

telas.boasvindas = () => `
  <section class="boas-vindas">
    <span class="marca-app">${icone('consulta')}</span>
    <h1>Saúde Sempre</h1>
    <p>Seus exames e consultas guardados em um só lugar, prontos para mostrar a qualquer médico.</p>
    <form data-form="inicio">
      <div class="campo"><label for="c-nome">Como você se chama?</label>
        <input id="c-nome" name="nome" required autocomplete="name"></div>
      <button class="botao principal largo">Começar</button>
    </form>
    <button class="botao largo" data-acao="exemplo">Explorar com dados de exemplo</button>
    <p class="miudo">As informações ficam somente neste aparelho.</p>
  </section>`;

telas.inicio = () => {
  const [proxima] = compromissos();
  const dias = ocorrenciasPorDia();
  const semana = Array.from({ length: 7 }, (_, i) => Dados.dataISO(i));
  const atencao = perfil.condicoes.filter(c => c.atencao);
  const ultimos = registros.filter(r => !ehFuturo(r)).slice(0, 3);
  const pendencias = [['realizado', 'aguardando resultado'], ['pedido', 'por fazer']].map(([situacao, texto]) => {
    const lista = registros.filter(r => r.tipo === 'exame' && r.situacao === situacao);
    return lista.length ? `
      <a class="pendencia t-exame" href="#/registros/exame/${situacao}">
        <span class="selo">${icone(situacao === 'pedido' ? 'exame' : 'espera')}</span>
        <span><strong>${lista.length} ${lista.length === 1 ? 'exame' : 'exames'} ${texto}</strong>
          <span>${esc(lista.slice(0, 3).map(r => r.titulo).join(', '))}${lista.length > 3 ? ` e mais ${lista.length - 3}` : ''}</span></span>${icone('seta')}
      </a>` : '';
  }).join('');
  const emUso = registros.filter(r => r.tipo === 'medicamento' && r.emUso);
  return `
    <header class="gerais">
      <h1>Olá, ${esc(perfil.nome.split(' ')[0])}</h1>
      <a class="avatar" href="#/perfil" aria-label="Perfil e informações pessoais">${icone('pessoa')}</a>
      <dl>
        ${perfil.nascimento ? `<div><dt>Idade</dt><dd>${idade()}</dd></div>` : ''}
        <div><dt>Sangue</dt><dd>${esc(perfil.sangue || 'Não informado')}</dd></div>
        <div><dt>Alergias</dt><dd>${esc(perfil.alergias || 'Não informado')}</dd></div>
      </dl>
      ${atencao.length ? `<ul class="atencao" aria-label="Condições de saúde que merecem atenção">
        ${atencao.map(c => `<li>${icone('alerta')}${esc(c.nome)}</li>`).join('')}</ul>` : ''}
    </header>
    <div class="inicio">
    <section class="s-remedios" aria-labelledby="t-em-uso">
      <div class="titulo-secao"><h2 id="t-em-uso">Remédios em uso${emUso.length ? ` <span class="conta">${emUso.length}</span>` : ''}</h2>
        <span class="setas" hidden>
          <button class="botao-icone" data-acao="rolar-remedios" data-sentido="-1" aria-label="Remédios anteriores">${icone('voltar')}</button>
          <button class="botao-icone" data-acao="rolar-remedios" data-sentido="1" aria-label="Próximos remédios">${icone('seta')}</button>
        </span>
        ${emUso.length ? '<a href="#/registros/medicamento">Ver todos</a>' : ''}</div>
      <div class="em-uso t-medicamento">
        ${emUso.map(r => `<a class="remedio" href="#/registro/${esc(r.id)}">${icone('medicamento')}<span>${esc(r.titulo)}</span></a>`).join('')}
        <a class="remedio novo" href="#/novo/medicamento" aria-label="Adicionar remédio em uso">${icone('mais')}<span>Adicionar</span></a>
      </div>
    </section>
    <section class="s-agenda">
    <div class="titulo-secao"><h2>Agenda</h2><a href="#/agenda">Ver calendário</a></div>
    <div class="painel">
      <div class="semana">
        ${semana.map((dia, i) => `<a href="#/agenda/${dia}" class="${i ? '' : 'hoje'}" aria-label="${rotuloDia(dia, dias.get(dia))}">
          <small>${i ? formatar(dia, { weekday: 'short' }).slice(0, 3) : 'hoje'}</small><b>${Number(dia.slice(8))}</b>${pontos(dias.get(dia))}</a>`).join('')}
      </div>
      ${proxima ? `
        <a class="proxima t-${proxima.r.tipo}" href="#/registro/${esc(proxima.r.id)}">
          <span class="dia"><b>${Number(proxima.data.slice(8))}</b>${formatar(proxima.data, { month: 'short' })}</span>
          <span><small>${proxima.r.tipo === 'exame' ? 'Próximo' : 'Próxima'} ${TIPOS[proxima.r.tipo].um.toLowerCase()}</small><strong>${esc(proxima.r.titulo)}</strong>
            <span>${esc([proxima.hora, proxima.r.profissional || proxima.r.local].filter(Boolean).join(', '))}</span></span>
        </a>` : pendencias ? '' : '<p class="sem-compromisso">Nenhum compromisso marcado.</p>'}
      ${pendencias}
    </div>
    </section>
    <section class="s-historico">
    <div class="titulo-secao"><h2>Meu histórico</h2></div>
    <div class="atalhos">
      ${Object.entries(TIPOS).map(([t, d]) => {
        const n = registros.filter(r => r.tipo === t).length;
        return `<a class="atalho t-${t}" href="#/registros/${t}">${icone(t)}<b>${n}<span class="so-leitor"> ${n === 1 ? 'registro' : 'registros'} em </span></b>
          <strong>${d.varios}</strong></a>`;
      }).join('')}
      <a class="atalho t-medico" href="#/registros/medico">${icone('medico')}<strong>Meus Médicos</strong>
        <b>${perfil.medicos.length}<span class="so-leitor"> ${perfil.medicos.length === 1 ? 'cadastrado' : 'cadastrados'}</span></b></a>
    </div>
    </section>
    <section class="s-ultimos">
    ${ultimos.length ? `
      <div class="titulo-secao"><h2>Últimos registros</h2><a href="#/registros">Ver todos</a></div>
      <div class="pilha">${ultimos.map(cartao).join('')}</div>`
      : `<div class="vazio"><p>Seu histórico começa aqui. Que tal guardar o exame mais recente?</p>
          <button class="botao principal" data-acao="incluir">Adicionar registro</button></div>`}
    </section>
    </div>`;
};

telas.agenda = escolhido => {
  const hoje = Dados.dataISO();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(escolhido) || isNaN(new Date(escolhido + 'T00:00'))) escolhido = hoje;
  const [ano, mes] = escolhido.split('-').map(Number);
  const primeiro = new Date(ano, mes - 1, 1);
  const total = new Date(ano, mes, 0).getDate();
  const dias = ocorrenciasPorDia();
  // Ao trocar de mês, abre em hoje (se for o mês atual) ou no dia 1º
  const outroMes = n => {
    const iso = Dados.paraISO(new Date(ano, mes - 1 + n, 1));
    return iso.slice(0, 7) === hoje.slice(0, 7) ? hoje : iso;
  };
  const lista = dias.get(escolhido);
  const botaoMes = (n, rotulo, ic) => `<a class="botao-mes" data-troca href="#/agenda/${outroMes(n)}" aria-label="${rotulo}">${icone(ic)}</a>`;
  return `
    ${cabecalhoVoltar('Agenda', '#/inicio')}
    <section class="calendario" aria-label="Calendário">
      <div class="mes">
        ${botaoMes(-1, 'Mês anterior', 'voltar')}
        <h2 aria-live="polite">${formatar(escolhido, { month: 'long', year: 'numeric' })}</h2>
        ${botaoMes(1, 'Próximo mês', 'seta')}
      </div>
      <div class="grade-mes">
        ${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(d => `<small aria-hidden="true">${d}</small>`).join('')}
        ${Array.from({ length: total }, (_, i) => {
          const iso = `${escolhido.slice(0, 8)}${String(i + 1).padStart(2, '0')}`;
          const classes = [iso === hoje && 'hoje', iso === escolhido && 'escolhido', dias.has(iso) && 'cheio'].filter(Boolean).join(' ');
          return `<a data-troca href="#/agenda/${iso}" class="${classes}" ${i ? '' : `style="grid-column-start:${primeiro.getDay() + 1}"`}
            aria-label="${rotuloDia(iso, dias.get(iso))}" ${iso === escolhido ? 'aria-current="date"' : ''}><b>${i + 1}</b>${pontos(dias.get(iso))}</a>`;
        }).join('')}
      </div>
      ${escolhido === hoje ? '' : `<a class="voltar-hoje" data-troca href="#/agenda/${hoje}">Ir para hoje</a>`}
    </section>
    <section class="do-dia">
      <h2>${escolhido === hoje ? 'Hoje, ' : ''}${formatar(escolhido, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
      <div class="pilha">
        ${lista ? lista.map(({ r, rotulo }) => `
          <a class="cartao t-${r.tipo}" href="#/registro/${esc(r.id)}">
            <span class="selo">${icone(r.tipo)}</span>
            <span class="cartao-texto">
              <span>${rotulo}${r.hora ? ', ' + esc(r.hora) : ''}</span>
              <strong>${esc(r.titulo)}</strong>
              ${[r.dose, r.profissional, r.local].some(Boolean) ? `<span>${esc([r.dose, r.profissional, r.local].filter(Boolean).join(', '))}</span>` : ''}
              ${r.notas ? `<span class="notas-dia">${esc(r.notas)}</span>` : ''}
            </span>
          </a>`).join('') : '<p class="miudo">Nada registrado neste dia.</p>'}
      </div>
      <button class="botao largo" data-acao="incluir" data-dia="${escolhido}">${icone('mais')}Adicionar neste dia</button>
    </section>`;
};

const naSituacao = (r, situacao) => !situacao || (situacao === 'sem' ? !r.situacao : r.situacao === situacao);

function cartaoMedico(m) {
  const n = consultasDo(m).length;
  return `
    <a class="cartao t-medico" href="#/medico/${esc(m.id)}">
      <span class="selo">${icone('medico')}</span>
      <span class="cartao-texto">
        <strong>${esc(m.nome)}</strong>
        ${[m.especialidade, m.local].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}
        <span class="cartao-data">${n ? `${n} ${n === 1 ? 'consulta' : 'consultas'}` : 'Nenhuma consulta vinculada'}</span>
      </span>
    </a>`;
}

// Quem já aparece nas consultas, mas ainda não foi cadastrado; vale a consulta mais recente de cada um
function medicosSugeridos() {
  const nomes = new Map();
  for (const r of registros) {
    if (r.tipo !== 'consulta' || !r.profissional?.trim() || medicoPorId(r.medicoId) || medicoPorNome(r.profissional)) continue;
    const chave = semAcento(r.profissional.trim());
    if (!nomes.has(chave)) nomes.set(chave, r);
  }
  return [...nomes.values()];
}

function listaMedicos(alvo) {
  const lista = perfil.medicos.filter(m =>
    semAcento([m.nome, m.especialidade, m.local, m.registro, m.telefone, m.notas].join(' ')).includes(alvo));
  const sugeridos = alvo ? [] : medicosSugeridos();
  return `
    ${lista.length ? `<div class="pilha pilha-medicos">${lista.map(cartaoMedico).join('')}</div>`
      : `<div class="vazio"><p>${alvo ? 'Nada encontrado para essa busca.' : 'Cadastre os médicos e outros profissionais que acompanham você.'}</p></div>`}
    ${sugeridos.length ? `<h2 class="ano">Aparecem nas suas consultas</h2><p class="miudo dica-sugeridos">Toque para incluir em Meus Médicos.</p>
      <div class="pilha">${sugeridos.map(r => `
        <a class="cartao sugerido t-medico" href="#/novo-medico/${esc(r.id)}"><span class="selo">${icone('mais')}</span>
          <span class="cartao-texto"><strong>${esc(r.profissional)}</strong><span>${esc(r.titulo)}</span></span></a>`).join('')}</div>` : ''}`;
}

function listaRegistros(tipo, situacao) {
  const alvo = semAcento(busca.trim());
  if (tipo === 'medico') return listaMedicos(alvo);
  const filtrado = tipo === 'exame' && temFiltro();
  const lista = registros.filter(r => (!tipo || r.tipo === tipo) && naSituacao(r, situacao) && (!filtrado || noFiltro(r)) &&
    semAcento([r.titulo, r.profissional, r.local, r.dose, r.motivo, r.notas].join(' ')).includes(alvo));
  if (!lista.length) {
    return `<div class="vazio"><p>${filtrado ? 'Nenhum exame com esses filtros.' : alvo ? 'Nada encontrado para essa busca.' : situacao ? 'Nenhum exame nesta situação.' : `${tipo ? TIPOS[tipo].vazio : 'Nenhum registro ainda'}.`}</p></div>`;
  }
  const anos = new Map();
  for (const r of lista) {
    const ano = r.data.slice(0, 4);
    if (!anos.has(ano)) anos.set(ano, []);
    anos.get(ano).push(r);
  }
  const pilha = itens => `<div class="pilha">${itens.map(cartao).join('')}</div>`;
  return [...anos].map(([ano, itens]) => `<h2 class="ano">${ano}</h2>${tipo === 'exame' ? porMes(itens, pilha) : pilha(itens)}`).join('');
}

function porMes(itens, pilha) {
  const meses = new Map();
  for (const r of itens) {
    const mes = r.data.slice(0, 7);
    if (!meses.has(mes)) meses.set(mes, []);
    meses.get(mes).push(r);
  }
  return [...meses.values()].map(doMes => `<h3 class="mes-lista">${formatar(doMes[0].data, { month: 'long' })}</h3>${pilha(doMes)}`).join('');
}

/* Filtros dos exames. A data é a mesma do cartão: a do pedido ou a da realização. */

// Contados até hoje. Rótulos curtos, para caberem no celular
const PERIODOS = { 30: '30 dias', 90: '3 meses', 180: '6 meses', 365: '12 meses' };
const temFiltro = () => Object.values(filtroExame).some(Boolean);

function limitesDoFiltro() {
  const { periodo, de, ate } = filtroExame;
  if (PERIODOS[periodo]) return [Dados.dataISO(-periodo), Dados.dataISO()];
  if (periodo === 'datas') return de && ate && de > ate ? [ate, de] : [de, ate];
  return periodo ? [periodo + '-01-01', periodo + '-12-31'] : ['', ''];
}

function noFiltro(r) {
  const [de, ate] = limitesDoFiltro();
  return r.data >= de && (!ate || r.data <= ate) && (!filtroExame.categoria || tipoDoExame(r) === filtroExame.categoria);
}

function filtrosExame() {
  const exames = registros.filter(r => r.tipo === 'exame');
  if (!exames.length) {
    filtroExame = { ...SEM_FILTRO };
    return '';
  }
  const anos = [...new Set(exames.map(r => r.data.slice(0, 4)))];
  const tipos = Object.keys(TIPOS_EXAME).filter(t => exames.some(r => tipoDoExame(r) === t));
  // O ano ou o tipo escolhido pode ter saído da lista depois de uma edição ou exclusão
  if (/^\d{4}$/.test(filtroExame.periodo) && !anos.includes(filtroExame.periodo)) filtroExame.periodo = '';
  if (!tipos.includes(filtroExame.categoria)) filtroExame.categoria = '';
  const opcao = (campo, v, rotulo) => `<option value="${v}" ${filtroExame[campo] === v ? 'selected' : ''}>${rotulo}</option>`;
  const data = (campo, rotulo) => `<div class="campo"><label for="f-${campo}">${rotulo}</label>
    <input type="date" id="f-${campo}" name="${campo}" value="${esc(filtroExame[campo])}" min="1900-01-01" max="2100-12-31"></div>`;
  return `<div class="filtros-exame" data-filtro-exame>
    <div class="campo"><label for="f-periodo">Período</label><select id="f-periodo" name="periodo">
      ${opcao('periodo', '', 'Todos')}${Object.entries(PERIODOS).map(([v, r]) => opcao('periodo', v, r)).join('')}
      ${anos.map(a => opcao('periodo', a, a)).join('')}${opcao('periodo', 'datas', 'Por datas')}</select></div>
    <div class="campo"><label for="f-categoria">Tipo de exame</label><select id="f-categoria" name="categoria">
      ${opcao('categoria', '', 'Todos')}${tipos.map(t => opcao('categoria', t, TIPOS_EXAME[t].rotulo)).join('')}</select></div>
    <div class="intervalo" ${filtroExame.periodo === 'datas' ? '' : 'hidden'}>${data('de', 'De')}${data('ate', 'Até')}</div>
    <button class="botao" data-acao="limpar-filtros" ${temFiltro() ? '' : 'hidden'}>Limpar filtros</button>
  </div>`;
}

// Atualiza só o que muda, para o campo em uso não perder o foco
function aplicarFiltroExame() {
  const { situacao } = $('[data-busca]').dataset;
  $('.intervalo').hidden = filtroExame.periodo !== 'datas';
  $('[data-acao="limpar-filtros"]').hidden = !temFiltro();
  $('.filtro').outerHTML = filtroExames(situacao);
  $('#lista').innerHTML = listaRegistros('exame', situacao);
}

function filtroExames(situacao) {
  const exames = registros.filter(r => r.tipo === 'exame');
  const opcoes = [['', 'Todos'], ['pedido', 'Por fazer'], ['realizado', 'Aguardando'], ['resultado', 'Com resultado'], ['sem', 'Sem situação']];
  return `<nav class="filtro" aria-label="Situação do exame">${opcoes.map(([v, rotulo]) => {
    const n = exames.filter(r => naSituacao(r, v) && noFiltro(r)).length;
    return v === 'sem' && !exames.some(r => !r.situacao) ? '' : `<a href="#/registros/exame${v && '/' + v}" ${v === situacao ? 'aria-current="page"' : ''}>${rotulo} <b>${n}</b></a>`;
  }).join('')}</nav>`;
}

telas.registros = (tipo, situacao) => {
  if (!TIPOS[tipo] && tipo !== 'medico') tipo = '';
  if (tipo !== 'exame' || !(SITUACOES[situacao] || situacao === 'sem')) situacao = '';
  const aba = (t, rotulo, ic) => `
    <a href="#/registros${t ? '/' + t : ''}" class="${t ? 't-' + t : ''}" ${t === tipo ? 'aria-current="page"' : ''}>${icone(ic)}${rotulo}</a>`;
  return `
    ${cabecalho('Registros')}
    <div class="fichario">
      <nav class="abas" aria-label="Categorias">
        ${aba('', 'Tudo', 'lista')}
        ${Object.entries(TIPOS).map(([t, d]) => aba(t, d.varios, t)).join('')}
        ${aba('medico', 'Meus Médicos', 'medico')}
      </nav>
      <section class="folhas">
        <label class="busca">${icone('busca')}<span class="so-leitor">Buscar registros</span>
          <input type="search" placeholder="Buscar" value="${esc(busca)}" data-busca="${tipo}" data-situacao="${situacao}"></label>
        ${tipo === 'medico' ? `<a class="botao largo" href="#/novo-medico">${icone('mais')}Novo médico</a>`
          : tipo ? `<a class="botao largo" href="#/novo/${tipo}">${icone('mais')}${TIPOS[tipo].novo}</a>`
          : `<button class="botao largo" data-acao="incluir">${icone('mais')}Adicionar</button>`}
        ${tipo === 'exame' ? filtrosExame() + filtroExames(situacao) : ''}
        <div id="lista">${listaRegistros(tipo, situacao)}</div>
      </section>
    </div>`;
};

// Só nos exames o significado da data muda conforme a situação
function comRotuloDaData(c, r) {
  if (c.soPedido) return { ...c, oculto: r.situacao !== 'pedido' };
  if (c.id !== 'data' || !SITUACOES[r.situacao]) return c;
  return { ...c, rotulo: SITUACOES[r.situacao].data, max: r.situacao === 'pedido' ? '' : Dados.dataISO() };
}

function etapasExame(r) {
  const ordem = Object.keys(SITUACOES);
  const atual = ordem.indexOf(r.situacao);
  if (atual < 0) {
    return `<div class="etapas-aviso"><p>A situação deste exame ainda não foi informada.</p>
      <a class="botao" href="#/editar/${esc(r.id)}">Informar situação</a></div>`;
  }
  const proximo = {
    pedido: '<button class="botao principal largo" data-acao="marcar-realizado" data-id="' + esc(r.id) + '">Já fiz este exame</button>',
    realizado: `<a class="botao principal largo" href="#/editar/${esc(r.id)}/resultado">Recebi o resultado</a>`,
  }[r.situacao] ?? '';
  return `<ol class="etapas" aria-label="Situação do exame">${ordem.map((s, i) => `
    <li class="${i <= atual ? 'feita' : ''}" ${i === atual ? 'aria-current="step"' : ''}><span>${i <= atual ? icone('certo') : i + 1}</span>${SITUACOES[s].rotulo}</li>`).join('')}</ol>${proximo}`;
}

telas.registro = id => {
  const r = registros.find(x => x.id === id);
  if (!r) return `${cabecalhoVoltar('Registro', origem)}<div class="vazio"><p>Este registro não existe mais.</p></div>`;
  const linhas = TIPOS[r.tipo].campos.map(c => comRotuloDaData(c, r)).filter(c => !['titulo', 'situacao'].includes(c.id) && c.tipo !== 'medico' && (c.tipo === 'consulta' ? consultaDe(r) : r[c.id] || c.sempre)).map(c => {
    if (c.tipo === 'consulta') {
      const consulta = consultaDe(r);
      return `<div><dt>${c.rotulo}</dt><dd><a class="vinculo" href="#/registro/${esc(consulta.id)}">${esc(rotuloConsulta(consulta))}${icone('seta')}</a></dd></div>`;
    }
    if (c.id === 'profissional' && medicoPorId(r.medicoId)) {
      return `<div><dt>${c.rotulo}</dt><dd><a class="vinculo" href="#/medico/${esc(r.medicoId)}">${esc(r.profissional)}${icone('seta')}</a></dd></div>`;
    }
    let valor = r[c.id] || 'Não informado';
    if (c.tipo === 'date') valor = formatar(valor, { dateStyle: 'long' });
    if (c.tipo === 'checkbox') valor = 'Sim';
    if (c.tipo === 'categoria') valor = TIPOS_EXAME[tipoDoExame(r)].rotulo;
    return `<div><dt>${c.rotulo}</dt><dd>${esc(valor)}</dd></div>`;
  }).join('');
  return `
    ${cabecalhoVoltar(TIPOS[r.tipo].um, destinoVoltar())}
    <article class="detalhe t-${r.tipo}">
      <div class="detalhe-titulo"><span class="selo">${icone(r.tipo)}</span><h2>${esc(r.titulo)}</h2></div>
      ${r.tipo === 'exame' ? etapasExame(r) : ''}
      <dl>${linhas}${r.dataPedido ? `<div><dt>Data do pedido</dt><dd>${formatar(r.dataPedido, { dateStyle: 'long' })}</dd></div>` : ''}</dl>
      ${r.tipo === 'consulta' && r.profissional?.trim() && !medicoPorId(r.medicoId) && !medicoPorNome(r.profissional)
        ? `<a class="botao largo ao-calendario" href="#/novo-medico/${esc(r.id)}">${icone('medico')}Salvar em Meus Médicos</a>` : ''}
      ${eventoDe(r) ? `<button class="botao largo ao-calendario" data-acao="calendario" data-id="${esc(r.id)}">${icone('agenda')}Adicionar ao calendário</button>` : ''}
      <h3>Anexos</h3>
      ${r.anexos.length ? `<div class="anexos">${r.anexos.map(a => miniatura(a)).join('')}</div>`
        : '<p class="miudo">Nenhum documento anexado. Toque em Editar para incluir uma foto ou PDF.</p>'}
    </article>
    ${r.tipo === 'consulta' ? `
      <section class="pedidos">
        <h2>Exames pedidos</h2>
        <div class="pilha">${examesDe(r).map(cartao).join('') || '<p class="miudo">Nenhum exame vinculado a esta consulta.</p>'}</div>
        <a class="botao largo" href="#/novo/exame/${esc(r.id)}">${icone('mais')}Adicionar exame pedido</a>
      </section>` : ''}
    <div class="acoes">
      <button class="botao texto-perigo" data-acao="excluir" data-id="${esc(r.id)}">Excluir</button>
      <a class="botao ${ehPendente(r) ? '' : 'principal'}" href="#/editar/${esc(r.id)}">Editar</a>
    </div>`;
};

function miniatura(a, removivel = false) {
  const imagem = a.tipo.startsWith('image/');
  const url = urlDe(a.blob);
  const visual = imagem ? `<img src="${url}" alt="">` : `<span class="pdf">PDF</span>`;
  return `<div class="anexo">
    ${imagem ? `<button type="button" data-acao="ver" data-url="${url}" data-nome="${esc(a.nome)}">${visual}<span>${esc(a.nome)}</span></button>`
      : `<a href="${url}" target="_blank" rel="noopener">${visual}<span>${esc(a.nome)}</span></a>`}
    ${removivel ? `<button type="button" class="remover" data-acao="remover-anexo" data-id="${esc(a.id)}">Remover<span class="so-leitor"> ${esc(a.nome)}</span></button>` : ''}
  </div>`;
}

function formulario(tipo, r, volta = '') {
  const destino = volta || (r.id ? '#/registro/' + r.id : '#/registros/' + tipo);
  return `
    ${cabecalhoVoltar(r.id ? 'Editar ' + TIPOS[tipo].um.toLowerCase() : TIPOS[tipo].novo, destino)}
    <form class="formulario t-${tipo}" data-form="registro" data-tipo="${tipo}" data-id="${esc(r.id ?? '')}" data-volta="${esc(volta)}">
      <fieldset>
        <legend>Documentos</legend>
        <div class="anexos" id="anexos-form"></div>
        <div class="acoes">
          <label class="botao anexar-pdf">${icone('resumo')}Anexar PDF<input type="file" accept="application/pdf,.pdf" multiple data-anexar></label>
          <label class="botao">${icone('camera')}Tirar foto<input type="file" accept="image/*" capture="environment" data-anexar></label>
          <label class="botao">${icone('clipe')}Galeria<input type="file" accept="image/*" multiple data-anexar></label>
        </div>
      </fieldset>
      ${TIPOS[tipo].campos.map(c => campo(c.tipo === 'categoria' ? { ...c, automatico: rotuloAutomatico(r.titulo) } : comRotuloDaData(c, r), r[c.id])).join('')}
      <div class="acoes fixas">
        <a class="botao" href="${destino}">Cancelar</a>
        <button class="botao principal">Salvar</button>
      </div>
    </form>`;
}

// `origemNova` é o id da consulta que pediu o exame, o do médico da consulta ou o dia escolhido na agenda
telas.novo = (tipo, origemNova = '') => {
  if (!TIPOS[tipo]) tipo = 'exame';
  const comFoto = Boolean(fotoPendente);
  anexosForm = comFoto ? [fotoPendente] : [];
  formAlterado = comFoto; // sair sem salvar perderia a foto
  fotoPendente = null;
  const hoje = Dados.dataISO();
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(origemNova) ? origemNova : '';
  if (dia) {
    const futuro = dia > hoje;
    const marcar = tipo === 'exame' && futuro; // exame futuro é um pedido com data marcada
    return formulario(tipo, {
      data: marcar ? hoje : dia, agendadoPara: marcar ? dia : '', situacao: marcar ? 'pedido' : '', emUso: !futuro,
    }, '#/agenda/' + dia);
  }
  const medico = tipo === 'consulta' && medicoPorId(origemNova);
  if (medico) return formulario(tipo, { data: hoje, medicoId: medico.id, ...dadosDoMedico(medico) }, '#/medico/' + medico.id);
  const consulta = tipo === 'exame' && consultaDe({ consultaId: origemNova });
  return formulario(tipo, {
    data: consulta && !ehFuturo(consulta) ? consulta.data : hoje, emUso: true,
    situacao: comFoto ? 'resultado' : consulta ? 'pedido' : '', consultaId: consulta?.id, profissional: consulta?.profissional,
  }, consulta ? '#/registro/' + consulta.id : '');
};

telas.editar = (id, situacao) => {
  const r = registros.find(x => x.id === id);
  if (!r) return telas.registro(id);
  anexosForm = [...r.anexos];
  return formulario(r.tipo, r.tipo === 'exame' && SITUACOES[situacao] ? { ...r, situacao } : r);
};

/* ---------- Meus Médicos ---------- */

// O que o cadastro preenche na consulta
const dadosDoMedico = m => ({ titulo: m?.especialidade ?? '', profissional: m?.nome ?? '', local: m?.local ?? '' });

// Troca o que veio do médico anterior e preserva o que a pessoa escreveu
function preencherComMedico(form, medico, anterior) {
  const antes = dadosDoMedico(anterior);
  for (const [id, valor] of Object.entries(dadosDoMedico(medico))) {
    const el = form.elements[id];
    const atual = el.value.trim();
    if (id === 'profissional' || !atual || atual === antes[id]) el.value = valor;
  }
}

telas.medico = id => {
  const m = medicoPorId(id);
  if (!m) return `${cabecalhoVoltar('Médico', '#/registros/medico')}<div class="vazio"><p>Este cadastro não existe mais.</p></div>`;
  const discar = m.telefone.replace(/[^\d+]/g, '');
  const linhas = CAMPOS_MEDICO.filter(c => !['nome', 'especialidade'].includes(c.id) && m[c.id])
    .map(c => `<div><dt>${c.rotulo}</dt><dd>${esc(m[c.id])}</dd></div>`).join('');
  return `
    ${cabecalhoVoltar('Médico', destinoVoltar())}
    <article class="detalhe t-medico">
      <div class="detalhe-titulo"><span class="selo">${icone('medico')}</span>
        <div><h2>${esc(m.nome)}</h2>${m.especialidade ? `<p>${esc(m.especialidade)}</p>` : ''}</div></div>
      ${linhas ? `<dl>${linhas}</dl>` : ''}
      ${discar ? `<a class="botao largo ligar" href="tel:${esc(discar)}">Ligar</a>` : ''}
    </article>
    <section class="pedidos">
      <h2>Consultas</h2>
      <div class="pilha">${consultasDo(m).map(cartao).join('') || '<p class="miudo">Nenhuma consulta vinculada a este médico.</p>'}</div>
      <a class="botao largo" href="#/novo/consulta/${esc(m.id)}">${icone('mais')}Nova consulta com este médico</a>
    </section>
    <div class="acoes">
      <button class="botao texto-perigo" data-acao="excluir-medico" data-id="${esc(m.id)}">Excluir</button>
      <a class="botao principal" href="#/editar-medico/${esc(m.id)}">Editar</a>
    </div>`;
};

function formularioMedico(m, volta) {
  return `
    ${cabecalhoVoltar(m.id ? 'Editar médico' : 'Novo médico', volta || '#/registros/medico')}
    <form class="formulario t-medico" data-form="medico" data-id="${esc(m.id)}" data-volta="${esc(volta)}">
      ${CAMPOS_MEDICO.map(c => campo(c, m[c.id])).join('')}
      <div class="acoes fixas">
        <a class="botao" href="${esc(volta || '#/registros/medico')}">Cancelar</a>
        <button class="botao principal">Salvar</button>
      </div>
    </form>`;
}

// Com o id de uma consulta, aproveita o que já foi escrito nela
telas['novo-medico'] = consultaId => {
  const c = consultaDe({ consultaId });
  const daConsulta = c && trilha.at(-1) === '#/registro/' + c.id;
  return formularioMedico(c ? { nome: c.profissional, especialidade: c.titulo, local: c.local } : {}, daConsulta ? trilha.at(-1) : '');
};
telas['editar-medico'] = id => medicoPorId(id) ? formularioMedico(medicoPorId(id), '#/medico/' + id) : telas.medico(id);

// Todas as partes ficam no mesmo formulário: trocar de parte não perde nada e Salvar vale para todas
function mostrarParte(id) {
  $$('.parte').forEach(p => { p.hidden = p.id !== 'parte-' + id; });
  $$('.partes button').forEach(b => {
    if (b.dataset.parte === id) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  });
}

telas.perfil = () => `
  ${cabecalhoVoltar('Perfil', '#/inicio')}
  <form class="formulario" data-form="perfil">
    <nav class="partes" aria-label="Partes do perfil">${PARTES_PERFIL.map((p, i) =>
      `<button type="button" data-acao="parte-perfil" data-parte="${p.id}" ${i ? '' : 'aria-current="true"'}>${icone(p.icone)}${p.rotulo}</button>`).join('')}</nav>
    ${PARTES_PERFIL.map((p, i) => `<section class="parte" id="parte-${p.id}" aria-label="${p.rotulo}" ${i ? 'hidden' : ''}>
      ${p.dica ? `<p class="miudo">${p.dica}</p>` : ''}
      ${p.campos.map(id => campo(CAMPOS_PERFIL.find(c => c.id === id), perfil[id])).join('')}</section>`).join('')}
    <div class="acoes fixas"><button class="botao principal">Salvar perfil</button></div>
  </form>`;

function itensResumo() {
  const meses = Number(opcoesResumo.periodo);
  const limite = meses ? Dados.dataISO(-Math.round(meses * 30.44)) : '';
  return registros.filter(r => opcoesResumo.tipos.has(r.tipo) && !ehFuturo(r) &&
    (r.data >= limite || r.emUso || ehPendente(r))); // o que está em aberto aparece sempre, mesmo se antigo
}

function idade() {
  if (!perfil.nascimento) return '';
  const [a, m, d] = perfil.nascimento.split('-').map(Number);
  const h = new Date();
  const fez = h.getMonth() + 1 > m || (h.getMonth() + 1 === m && h.getDate() >= d);
  return `${h.getFullYear() - a - (fez ? 0 : 1)} anos`;
}

const dadosClinicos = () => [
  ['Nascimento', perfil.nascimento && `${formatar(perfil.nascimento)} (${idade()})`],
  ['Tipo sanguíneo', perfil.sangue || 'Não informado'],
  ['Alergias', perfil.alergias || 'Não informado'],
  ['Condições de saúde', perfil.condicoes.map(c => c.nome).join(', ') || 'Não informado'],
  ['Implantes e dispositivos', perfil.implantes.map(nomeImplante).join(', ')],
  ['Histórico familiar', perfil.familia.map(nomeFamiliar).join('\n')],
  ['Contatos de emergência', perfil.contatos.map(c => [c.nome + (c.parentesco ? ` (${c.parentesco.toLowerCase()})` : ''), c.telefone].filter(Boolean).join(', ')).join('\n')],
].filter(([, v]) => v);

function folhaResumo() {
  const itens = itensResumo();
  const secoes = ['medicamento', 'cirurgia', 'consulta', 'exame', 'vacina'].map(t => {
    const lista = itens.filter(r => r.tipo === t);
    if (!lista.length) return '';
    return `<h3><a href="#/registros/${t}">${TIPOS[t].varios}${icone('seta')}</a></h3><ul>${lista.map(r => `
      <li><a class="linha-resumo" href="#/registro/${esc(r.id)}"><div><span><strong>${esc(r.titulo)}</strong>${observacaoResumo(r)}</span><time>${formatar(r.data)}</time></div>
        ${[r.dose, r.profissional, r.local].filter(Boolean).length ? `<p>${esc([r.dose, r.profissional, r.local].filter(Boolean).join(', '))}</p>` : ''}
        ${consultaDe(r) ? `<p>Pedido na consulta: ${esc(consultaDe(r).titulo)}, ${formatar(consultaDe(r).data)}</p>` : ''}
        ${r.motivo ? `<p class="notas">Motivos: ${esc(r.motivo)}</p>` : ''}
        ${r.notas ? `<p class="notas">${esc(r.notas)}</p>` : ''}
        ${r.anexos.length ? `<p>Anexos: ${esc(r.anexos.map(a => a.nome).join(', '))}</p>` : ''}</a>
        ${opcoesResumo.imagens ? r.anexos.filter(a => a.tipo.startsWith('image/')).map(a =>
          `<img src="${urlDe(a.blob)}" alt="${esc(a.nome)}">`).join('') : ''}
      </li>`).join('')}</ul>`;
  }).join('');
  return `
    <h2>${esc(perfil.nome)}</h2>
    <dl>${dadosClinicos().map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${secoes || '<p>Nenhum registro neste período.</p>'}
    <footer>Informado pelo próprio paciente no app Saúde Sempre em ${formatar(Dados.dataISO())}.</footer>`;
}

function textoResumo() {
  const partes = [perfil.nome, ...dadosClinicos().map(([k, v]) => `${k}: ${v.replaceAll('\n', '; ')}`)];
  for (const [t, d] of Object.entries(TIPOS)) {
    const lista = itensResumo().filter(r => r.tipo === t);
    if (!lista.length) continue;
    partes.push('', d.varios.toUpperCase(), ...lista.map(r =>
      `- ${formatar(r.data)}: ${[r.titulo + observacaoResumo(r), r.dose, r.motivo && 'Motivos: ' + r.motivo, r.profissional, r.local, consultaDe(r) && `Pedido na consulta: ${consultaDe(r).titulo}, ${formatar(consultaDe(r).data)}`, r.notas].filter(Boolean).join('; ')}`));
  }
  return partes.join('\n');
}

telas.resumo = () => `
  ${cabecalho('Para o médico')}
  <div class="opcoes" data-opcoes-resumo>
    <div class="campo"><label for="c-periodo">Período</label>
      <select id="c-periodo" name="periodo">
        ${[['0', 'Todo o histórico'], ['12', 'Último ano'], ['60', 'Últimos 5 anos']].map(([v, r]) =>
          `<option value="${v}" ${opcoesResumo.periodo === v ? 'selected' : ''}>${r}</option>`).join('')}
      </select></div>
    <fieldset class="chips"><legend>Incluir</legend>
      ${Object.entries(TIPOS).map(([t, d]) =>
        `<label><input type="checkbox" name="tipo" value="${t}" ${opcoesResumo.tipos.has(t) ? 'checked' : ''}>${d.varios}</label>`).join('')}
      <label><input type="checkbox" name="imagens" ${opcoesResumo.imagens ? 'checked' : ''}>Fotos dos anexos</label>
    </fieldset>
  </div>
  <div class="acoes">
    <button class="botao" data-acao="compartilhar">Enviar texto</button>
    <button class="botao principal" data-acao="imprimir">Imprimir ou PDF</button>
  </div>
  <p class="miudo dica-resumo">Confira antes de gerar: toque em um item para abrir ou corrigir, ou no título para ver a seção.</p>
  <article class="folha" id="folha">${folhaResumo()}</article>`;

const preferencias = {
  tema: localStorage.getItem('tema') || 'auto',
  texto: localStorage.getItem('texto') || '100',
};
function aplicarPreferencias() {
  const raiz = document.documentElement;
  raiz.style.colorScheme = { claro: 'light', escuro: 'dark' }[preferencias.tema] || 'light dark';
  raiz.style.fontSize = preferencias.texto + '%';
}

/* ---------- Instalação ---------- */

let convite = null; // o navegador avisa quando o app pode ser instalado
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ehApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function blocoInstalar() {
  if (instalado()) return '';
  const texto = ehApple
    ? 'No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início". O app instalado começa vazio: se já cadastrou algo aqui, salve uma cópia antes e restaure-a nele.'
    : convite ? 'O app ganha um ícone próprio e abre mesmo sem internet.'
      : 'Abra o menu do navegador e procure por "Instalar" ou "Adicionar à tela inicial".';
  return `<section class="bloco"><h2>Instalar o app</h2><p>${texto}</p>
    ${convite ? '<button class="botao principal largo" data-acao="instalar">Instalar</button>' : ''}</section>`;
}

addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  convite = e;
  if ($('#tela').dataset.nome === 'ajustes') desenhar();
});
addEventListener('appinstalled', () => {
  convite = null;
  avisar('App instalado');
  if ($('#tela').dataset.nome === 'ajustes') desenhar();
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const jaTinha = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.register('sw.js').catch(erro => console.error(erro));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (jaTinha) avisar('Nova versão pronta. Ela aparece na próxima vez que você abrir o app.');
  });
}

telas.ajustes = () => {
  const opcoes = (nome, titulo, itens) => `
    <fieldset class="chips" data-preferencia="${nome}"><legend>${titulo}</legend>
      ${itens.map(([v, r]) => `<label><input type="radio" name="${nome}" value="${v}" ${preferencias[nome] === v ? 'checked' : ''}>${r}</label>`).join('')}
    </fieldset>`;
  return `
    ${cabecalho('Configurações')}
    ${blocoInstalar()}
    <section class="bloco"><h2>Aparência</h2>
      ${opcoes('texto', 'Tamanho do texto', [['100', 'Normal'], ['115', 'Grande'], ['130', 'Muito grande']])}
      ${opcoes('tema', 'Tema', [['auto', 'Do aparelho'], ['claro', 'Claro'], ['escuro', 'Escuro']])}
    </section>
    <section class="bloco"><h2>Cópia de segurança</h2>
      <p>Seus dados ficam só neste navegador. Se ele for limpo ou o aparelho for perdido, somente a cópia recupera o histórico. O arquivo não tem senha, então guarde-o em local seguro.</p>
      <button class="botao principal largo" data-acao="exportar">Salvar cópia</button>
      <label class="botao largo">Restaurar uma cópia<input type="file" accept="application/json,.json" data-restaurar></label>
    </section>
    <section class="bloco"><h2>Dados de exemplo</h2>
      <p>Carrega o histórico de uma pessoa fictícia para conhecer o app. Substitui o que estiver neste aparelho.</p>
      <button class="botao largo" data-acao="exemplo">Carregar exemplo</button>
    </section>
    <section class="bloco"><h2>Apagar</h2>
      <p>Remove o perfil, os registros e os anexos deste aparelho.</p>
      <button class="botao texto-perigo largo" data-acao="apagar-tudo">Apagar todos os dados</button>
    </section>
    <p class="miudo">Protótipo 0.12. O app organiza informações e não substitui orientação médica.</p>`;
};

/* ---------- Navegação ---------- */

const SEM_BARRA = ['novo', 'editar', 'novo-medico', 'editar-medico', 'boasvindas'];
let hashAtual = '';
let revertendo = false;

function desenhar() {
  const rolagem = scrollY;
  const telaAnterior = $('#tela').dataset.nome;
  posicoes[hashAtual] = rolagem;
  urls.forEach(URL.revokeObjectURL);
  urls = [];
  let [nome, ...args] = location.hash.replace(/^#\//, '').split('/');
  if (!perfil) nome = 'boasvindas';
  else if (!telas[nome] || nome === 'boasvindas') nome = 'inicio';
  formAlterado = false;
  hashAtual = location.hash;
  if (['inicio', 'registros', 'resumo', 'agenda'].includes(nome)) {
    origem = hashAtual || '#/inicio';
    trilha = [];
  } else if (nome === 'registro' || nome === 'medico') {
    const i = trilha.indexOf(hashAtual);
    trilha = i < 0 ? [...trilha, hashAtual] : trilha.slice(0, i + 1);
  }

  $('#tela').innerHTML = telas[nome](...args);
  $('#tela').dataset.nome = nome;
  if (nome === 'novo' || nome === 'editar') desenharAnexosForm();
  if (nome === 'inicio') {
    filtroExame = { ...SEM_FILTRO }; // as pendências do início abrem a lista completa
    $('.em-uso').scrollLeft = voltando ? rolagemRemedios : 0;
    ajustarSetas();
  }

  const barra = $('#barra');
  barra.hidden = SEM_BARRA.includes(nome);
  const secao = ['registro', 'medico'].includes(nome) ? origem.split('/')[1] : nome;
  const ativo = secao === 'agenda' ? 'inicio' : secao;
  const item = (n, rotulo, ic) =>
    `<a href="#/${n}" ${n === ativo ? 'aria-current="page"' : ''}>${icone(ic)}${rotulo}</a>`;
  barra.innerHTML = item('inicio', 'Início', 'inicio') + item('registros', 'Registros', 'lista') +
    `<button class="incluir" data-acao="incluir" aria-label="Adicionar registro">${icone('mais')}<span>Adicionar</span></button>` +
    item('resumo', 'Médico', 'resumo') + item('ajustes', 'Ajustes', 'ajustes');

  const trocaDeDia = nome === 'agenda' && telaAnterior === 'agenda';
  (trocaDeDia ? $('.grade-mes .escolhido') : $('#tela')).focus({ preventScroll: true });
  scrollTo(0, trocaDeDia ? rolagem : voltando ? posicoes[hashAtual] ?? 0 : 0);
  voltando = false;
}

function irPara(hash) {
  if (location.hash === hash) desenhar();
  else location.hash = hash;
}

addEventListener('hashchange', async () => {
  if (revertendo) { revertendo = false; return; }
  if (formAlterado) {
    const destino = location.hash;
    revertendo = true;
    location.hash = hashAtual; // permanece no formulário até a pessoa decidir
    const voltar = voltando;
    voltando = false;
    if (!await confirmar('Descartar alterações?', 'O que você preencheu ainda não foi salvo.', 'Descartar')) return;
    formAlterado = false;
    voltando = voltar;
    location.hash = destino;
    return;
  }
  if ($('#dialogo').open) $('#dialogo').close();
  desenhar();
});
addEventListener('beforeunload', e => { if (formAlterado) e.preventDefault(); });

/* ---------- Faixa de remédios ---------- */

let rolagemRemedios = 0; // mantém a posição ao voltar de um remédio

// As setas só aparecem quando há remédios fora da tela
function ajustarSetas() {
  const faixa = $('.em-uso');
  if (!faixa) return;
  const sobra = faixa.scrollWidth - faixa.clientWidth;
  $('.setas').hidden = sobra <= 1;
  const [anterior, proxima] = $$('.setas button');
  anterior.disabled = faixa.scrollLeft <= 1;
  proxima.disabled = faixa.scrollLeft >= sobra - 1;
}
addEventListener('resize', ajustarSetas);
document.addEventListener('scroll', e => { // "scroll" não borbulha: precisa da captura
  if (!e.target.classList?.contains('em-uso')) return;
  rolagemRemedios = e.target.scrollLeft;
  ajustarSetas();
}, true);

/* ---------- Calendário do aparelho ---------- */

// Um site não consegue escrever direto na agenda do celular. O app entrega o compromisso
// pronto, e a própria agenda cuida do aviso. As anotações não são enviadas.
function eventoDe(r) {
  const c = compromissos().find(x => x.r.id === r.id);
  if (!c) return null;
  const compacta = d => Dados.paraISO(d).replaceAll('-', '');
  const inicio = new Date(`${c.data}T${c.hora || '00:00'}`);
  const fim = new Date(inicio);
  if (c.hora) fim.setHours(fim.getHours() + 1); else fim.setDate(fim.getDate() + 1);
  const comHora = d => `${compacta(d)}T${d.toTimeString().slice(0, 5).replace(':', '')}00`;
  const texto = c.hora ? comHora : compacta;
  return {
    id: r.id, titulo: `${TIPOS[r.tipo].um}: ${r.titulo}`, local: r.local ?? '', detalhe: r.profissional ?? '',
    diaInteiro: !c.hora, inicio: texto(inicio), fim: texto(fim),
  };
}

const linkGoogle = e => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
  action: 'TEMPLATE', text: e.titulo, dates: `${e.inicio}/${e.fim}`, location: e.local, details: e.detalhe,
});

function arquivoAgenda(e) {
  const seguro = t => t.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const tipo = e.diaInteiro ? ';VALUE=DATE' : '';
  const aviso = quando => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + seguro(e.titulo), 'TRIGGER:' + quando, 'END:VALARM'];
  const agora = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const linhas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Saude Sempre//PT-BR', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${e.id}@saude-sempre`, 'DTSTAMP:' + agora, 'SEQUENCE:' + Math.floor(Date.now() / 1000),
    `DTSTART${tipo}:${e.inicio}`, `DTEND${tipo}:${e.fim}`, 'SUMMARY:' + seguro(e.titulo),
    ...(e.local ? ['LOCATION:' + seguro(e.local)] : []), ...(e.detalhe ? ['DESCRIPTION:' + seguro(e.detalhe)] : []),
    // Sem horário, o evento começa à meia-noite: 12 horas antes é o meio-dia da véspera
    ...(e.diaInteiro ? aviso('-PT12H') : [...aviso('-P1D'), ...aviso('-PT2H')]),
    'END:VEVENT', 'END:VCALENDAR',
  ];
  // O formato limita cada linha a 75 bytes; 35 letras cabem mesmo com acentos
  const dobrar = l => [...l].reduce((s, letra, i) => s + (i && i % 35 === 0 ? '\r\n ' : '') + letra, '');
  return new Blob([linhas.map(dobrar).join('\r\n') + '\r\n'], { type: 'text/calendar' });
}

function baixar(blob, nome) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

/* ---------- Anexos ---------- */

function prepararAnexos(arquivos) {
  const aceitos = [...arquivos]
    // Alguns celulares não informam o tipo do arquivo; nesse caso vale a extensão
    .map(f => !Dados.tipoAceito(f.type) && /\.pdf$/i.test(f.name) ? new File([f], f.name, { type: 'application/pdf' }) : f)
    .filter(f => Dados.tipoAceito(f.type));
  if (aceitos.length < arquivos.length) avisar('Só é possível anexar imagens e PDF.');
  return aceitos.map(f => ({ id: Dados.novoId(), nome: f.name, tipo: f.type, blob: f }));
}

function desenharAnexosForm() {
  $('#anexos-form').innerHTML = anexosForm.map(a => miniatura(a, true)).join('');
}

/* ---------- Ações ---------- */

const acoes = {
  incluir: abrirInclusao,
  'rolar-remedios'(el) {
    const faixa = $('.em-uso');
    const suave = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    faixa.scrollBy({ left: el.dataset.sentido * faixa.clientWidth * .8, behavior: suave ? 'smooth' : 'auto' });
  },
  calendario(el) {
    const r = registros.find(x => x.id === el.dataset.id);
    const evento = eventoDe(r);
    if (!evento) return desenhar(); // o horário passou com a tela aberta
    abrirDialogo(`
      <h2>Adicionar ao calendário</h2>
      <p>O calendário do aparelho avisa você perto da data.</p>
      <div class="opcoes-calendario">
        <a class="botao principal largo" href="${esc(linkGoogle(evento))}" target="_blank" rel="noopener noreferrer" data-acao="fechar">Google Agenda</a>
        <button class="botao largo" data-acao="baixar-evento" data-id="${esc(r.id)}">iPhone, Outlook e outros</button>
      </div>
      <p class="miudo">Vão para o calendário o nome, a data, o profissional e o local. Suas anotações e anexos não vão. Se mudar a data aqui, atualize também no calendário.</p>
      <form method="dialog"><button class="botao largo">Cancelar</button></form>`);
  },
  'baixar-evento'(el) {
    const evento = eventoDe(registros.find(x => x.id === el.dataset.id));
    $('#dialogo').close();
    baixar(arquivoAgenda(evento), 'compromisso.ics');
    avisar('Abra o arquivo baixado para salvar no calendário.');
  },
  async instalar() {
    const pedido = convite;
    convite = null; // o navegador só aceita usar o convite uma vez
    await pedido.prompt();
    desenhar();
  },
  async exemplo(el) {
    if (perfil && !await confirmar('Carregar dados de exemplo?', 'O perfil, os registros e os anexos atuais serão substituídos. Não é possível desfazer.', 'Substituir')) return;
    el.disabled = true;
    try { await Exemplo.carregar(); } finally { el.disabled = false; }
    await recarregar();
    irPara('#/inicio');
  },
  async excluir(el) {
    const temExames = registros.some(r => r.consultaId === el.dataset.id);
    if (!await confirmar('Excluir registro?', 'O registro e seus anexos serão apagados deste aparelho.' +
      (temExames ? ' Os exames pedidos nesta consulta continuam guardados.' : ''), 'Excluir')) return;
    const destino = destinoVoltar();
    await Dados.excluir(el.dataset.id);
    await recarregar();
    irPara(destino);
    avisar('Registro excluído');
  },
  async 'excluir-medico'(el) {
    const m = medicoPorId(el.dataset.id);
    const consultas = consultasDo(m);
    if (!await confirmar('Excluir médico?', `${m.nome} sairá de Meus Médicos.` +
      (consultas.length ? ' As consultas continuam guardadas.' : ''), 'Excluir')) return;
    const destino = destinoVoltar();
    await Dados.salvarComPerfil({ ...perfil, medicos: perfil.medicos.filter(x => x.id !== m.id) },
      consultas.map(c => ({ ...c, medicoId: '' })));
    await recarregar();
    irPara(destino);
    avisar('Médico excluído');
  },
  'marcar-realizado'(el) {
    const marcado = registros.find(r => r.id === el.dataset.id).agendadoPara;
    abrirDialogo(`<form data-form="realizado" data-id="${esc(el.dataset.id)}">
      <h2>Quando você fez o exame?</h2>
      ${campo({ id: 'data', rotulo: 'Data da realização', tipo: 'date', exigido: true, max: Dados.dataISO() }, marcado && marcado <= Dados.dataISO() ? marcado : Dados.dataISO())}
      <div class="acoes"><button type="button" class="botao" data-acao="fechar">Cancelar</button>
        <button class="botao principal">Salvar</button></div></form>`);
  },
  'parte-perfil'(el) {
    mostrarParte(el.dataset.parte);
    scrollTo(0, 0);
  },
  'limpar-filtros'() {
    filtroExame = { ...SEM_FILTRO };
    $('.filtros-exame').outerHTML = filtrosExame();
    aplicarFiltroExame();
    $('#f-periodo').focus();
  },
  fechar() { $('#dialogo').close(); },
  ver(el) {
    abrirDialogo(`<img src="${el.dataset.url}" alt="${esc(el.dataset.nome)}">
      <form method="dialog"><button class="botao largo">Fechar</button></form>`, 'visualizador');
  },
  'remover-anexo'(el) {
    anexosForm = anexosForm.filter(a => a.id !== el.dataset.id);
    formAlterado = true;
    desenharAnexosForm();
  },
  'adicionar-item'(el) {
    const lista = el.closest('[data-lista]');
    const definicao = CAMPOS_PERFIL.find(c => c.id === lista.dataset.lista);
    $('.itens', lista).insertAdjacentHTML('beforeend', itemLista(definicao));
    $('.item-lista:last-child input', lista).focus();
  },
  'remover-item'(el) {
    const lista = el.closest('[data-lista]');
    el.closest('.item-lista').remove();
    formAlterado = true;
    $('[data-acao="adicionar-item"]', lista).focus();
  },
  async imprimir() {
    await Promise.all($$('#folha img').map(i => i.decode().catch(() => {})));
    print();
  },
  async compartilhar() {
    const text = textoResumo();
    if (navigator.share) {
      try { await navigator.share({ title: 'Resumo de saúde', text }); }
      catch (e) { if (e.name !== 'AbortError') throw e; }
    } else {
      await navigator.clipboard.writeText(text);
      avisar('Resumo copiado. Cole onde quiser enviar.');
    }
  },
  async exportar() {
    baixar(await Dados.exportar(), `saude-sempre-${Dados.dataISO()}.json`);
    avisar('Cópia gerada');
  },
  async 'apagar-tudo'() {
    if (!await confirmar('Apagar todos os dados?', 'Não é possível desfazer. Salve uma cópia antes, se quiser guardar o histórico.', 'Apagar tudo')) return;
    await Dados.apagarTudo();
    await recarregar();
    irPara('#/inicio');
  },
};

const envios = {
  async inicio(form) {
    await Dados.salvarPerfil(Dados.normalizarPerfil({ nome: form.elements.nome.value.trim() }));
    navigator.storage?.persist?.(); // pede ao navegador para não descartar os dados
    await recarregar();
    irPara('#/inicio');
  },
  async perfil(form) {
    await Dados.salvarPerfil({ ...perfil, ...lerForm(form, CAMPOS_PERFIL) });
    await recarregar();
    formAlterado = false;
    irPara('#/inicio');
    avisar('Perfil salvo');
  },
  async medico(form) {
    const antes = medicoPorId(form.dataset.id);
    const m = { id: antes?.id ?? Dados.novoId(), ...lerForm(form, CAMPOS_MEDICO) };
    const outros = perfil.medicos.filter(x => x.id !== m.id);
    if (outros.some(x => mesmoNome(x.nome, m.nome) && mesmoNome(x.especialidade, m.especialidade))) {
      return avisar('Este médico já está cadastrado.');
    }
    const alterados = new Map();
    let vinculadas = 0;
    if (antes?.nome !== m.nome) {
      // Corrigir o nome vale para tudo o que é deste médico: consultas, exames, remédios e cirurgias
      if (antes) {
        const homonimo = outros.some(x => mesmoNome(x.nome, antes.nome));
        registros.filter(r => mesmoNome(r.profissional, antes.nome) && (r.medicoId === m.id || (!homonimo && !medicoPorId(r.medicoId))))
          .forEach(r => alterados.set(r.id, { ...r, profissional: m.nome }));
      }
      // Consultas antigas com o mesmo nome passam a fazer parte do cadastro
      if (!outros.some(x => mesmoNome(x.nome, m.nome))) {
        for (const r of registros) {
          if (r.tipo !== 'consulta' || medicoPorId(r.medicoId) || !mesmoNome(r.profissional, m.nome)) continue;
          alterados.set(r.id, { ...r, profissional: m.nome, medicoId: m.id });
          vinculadas++;
        }
      }
    }
    await Dados.salvarComPerfil({ ...perfil, medicos: [...outros, m] }, [...alterados.values()]);
    await recarregar();
    formAlterado = false;
    irPara(form.dataset.volta || '#/medico/' + m.id);
    avisar('Médico salvo' + (vinculadas ? ` e vinculado a ${vinculadas} ${vinculadas === 1 ? 'consulta' : 'consultas'}` : ''));
  },
  async realizado(form) {
    const r = registros.find(x => x.id === form.dataset.id);
    await Dados.salvar({ ...r, situacao: 'realizado', dataPedido: r.data, agendadoPara: '', data: form.elements.data.value });
    await recarregar();
    $('#dialogo').close();
    desenhar();
    avisar('Exame marcado como realizado');
  },
  async registro(form) {
    const { tipo, id, volta } = form.dataset;
    const base = registros.find(r => r.id === id) ??
      { id: Dados.novoId(), tipo, hora: '', profissional: '', local: '', dose: '', notas: '', emUso: false };
    const r = { ...base, ...lerForm(form, TIPOS[tipo].campos), anexos: anexosForm };
    if (r.situacao !== 'pedido') r.agendadoPara = '';
    if (r.situacao === 'pedido') r.dataPedido = '';
    else if (base.situacao === 'pedido') r.dataPedido = base.data;
    await Dados.salvar(r);
    await recarregar();
    formAlterado = false;
    // Quem veio da agenda volta para o dia em que o registro ficou
    irPara(volta.startsWith('#/agenda/') ? '#/agenda/' + (r.agendadoPara || r.data) : volta || '#/registro/' + r.id);
    avisar('Registro salvo');
  },
};

function tratarErro(e) {
  console.error(e);
  avisar(e?.name === 'QuotaExceededError'
    ? 'Não há espaço suficiente neste aparelho.'
    : 'Não foi possível concluir. Tente novamente.');
}

document.addEventListener('click', async e => {
  if (e.target.closest('[data-voltar]')) voltando = true;
  const troca = e.target.closest('[data-troca]');
  if (troca && !e.ctrlKey && !e.metaKey && !e.shiftKey) { // trocar de dia não enche o histórico do navegador
    e.preventDefault();
    return location.replace(troca.getAttribute('href'));
  }
  if (e.target === $('#dialogo')) return $('#dialogo').close(); // toque fora
  const el = e.target.closest('[data-acao]');
  if (!el) return;
  try { await acoes[el.dataset.acao](el); } catch (erro) { tratarErro(erro); }
});

document.addEventListener('submit', async e => {
  const form = e.target;
  if (!form.dataset.form) return;
  e.preventDefault();
  // required aceita só espaços; aqui não
  const vazio = $$('input[required]', form).find(i => !i.value.trim());
  if (vazio) { vazio.value = ''; vazio.reportValidity(); return; }
  const botao = $('button:not([type=button])', form);
  botao.disabled = true;
  try { await envios[form.dataset.form](form); }
  catch (erro) { tratarErro(erro); }
  finally { botao.disabled = false; }
});

// Ao fechar uma lista do perfil, atualiza o resumo dela ("toggle" não borbulha)
document.addEventListener('toggle', e => {
  if (!e.target.matches('details[data-lista]') || e.target.open) return;
  const c = CAMPOS_PERFIL.find(x => x.id === e.target.dataset.lista);
  $('.previa', e.target).textContent = previaLista(c, lerCampo(e.target.closest('form'), c));
}, true);

// Um campo obrigatório vazio pode estar em uma parte escondida do perfil
document.addEventListener('invalid', e => {
  const parte = e.target.closest('.parte[hidden]');
  if (parte) mostrarParte(parte.id.replace('parte-', ''));
}, true);

document.addEventListener('input', e => {
  if (e.target.closest('[data-form="registro"], [data-form="perfil"], [data-form="medico"]')) formAlterado = true;
  // Escrever o nome de quem já está cadastrado cria o vínculo; mudar o nome desfaz
  const escolhaMedico = e.target.name === 'profissional' && e.target.form?.elements.medicoId;
  if (escolhaMedico?.options && !mesmoNome(medicoPorId(escolhaMedico.value)?.nome, e.target.value)) {
    escolhaMedico.value = medicoPorNome(e.target.value)?.id ?? '';
    if (escolhaMedico.value) escolhaMedico.dataset.anterior = escolhaMedico.value;
  }
  // Sugere o destaque enquanto a pessoa digita; se ela mexer na caixa, a escolha dela vale
  if (e.target.matches('[data-lista="condicoes"] [data-sub="atencao"]')) e.target.dataset.escolhido = 'sim';
  if (e.target.matches('[data-lista="condicoes"] [data-sub="nome"]')) {
    const caixa = $('[data-sub="atencao"]', e.target.closest('.item-lista'));
    if (!caixa.dataset.escolhido) caixa.checked = Dados.pedeAtencao(e.target.value);
  }
  if (e.target.name === 'titulo' && e.target.form?.elements.categoria) {
    e.target.form.elements.categoria.options[0].text = rotuloAutomatico(e.target.value);
  }
  if (e.target.dataset.busca !== undefined) {
    busca = e.target.value;
    $('#lista').innerHTML = listaRegistros(e.target.dataset.busca, e.target.dataset.situacao);
  }
});

document.addEventListener('change', async e => {
  const el = e.target;
  try {
    if (el.dataset.anexar !== undefined) {
      anexosForm.push(...prepararAnexos(el.files));
      el.value = '';
      desenharAnexosForm();
    } else if (el.dataset.exameRapido !== undefined) {
      [fotoPendente] = prepararAnexos(el.files);
      if (fotoPendente) {
        $('#dialogo').close();
        irPara('#/novo/exame');
      }
    } else if (el.dataset.restaurar !== undefined) {
      const arquivo = el.files[0];
      el.value = '';
      if (!arquivo) return;
      let copia;
      try { copia = await Dados.lerBackup(arquivo); }
      catch { return avisar('Este arquivo não é uma cópia válida do Saúde Sempre.'); }
      if (!await confirmar('Restaurar esta cópia?',
        `Ela tem ${copia.registros.length} registro(s) e vai substituir tudo o que está neste aparelho.`, 'Restaurar')) return;
      await Dados.substituirTudo(copia.perfil, copia.registros);
      await recarregar();
      irPara('#/inicio');
      avisar('Cópia restaurada');
    } else if (el.closest('[data-filtro-exame]')) {
      filtroExame[el.name] = el.value;
      if (el.name === 'periodo' && el.value !== 'datas') {
        filtroExame.de = filtroExame.ate = '';
        $('#f-de').value = $('#f-ate').value = '';
      }
      aplicarFiltroExame();
    } else if (el.name === 'situacao') {
      // Ao passar de pedido para realizado (ou voltar), a data do campo troca de significado
      const data = el.form.elements.data;
      const rotulo = $('label[for="c-data"]', el.form).firstChild;
      const novo = SITUACOES[el.value].data;
      const mudou = rotulo.data.trim() !== novo;
      const salvo = registros.find(r => r.id === el.form.dataset.id);
      rotulo.data = novo + ' ';
      el.form.elements.agendadoPara.closest('.campo').hidden = el.value !== 'pedido';
      data.max = el.value === 'pedido' ? '2100-12-31' : Dados.dataISO();
      if (mudou && salvo?.situacao) {
        const eraPedido = salvo.situacao === 'pedido';
        if (el.value === 'pedido') data.value = eraPedido ? salvo.data : salvo.dataPedido || salvo.data;
        else data.value = eraPedido ? Dados.dataISO() : salvo.data;
      }
    } else if (el.name === 'consultaId') {
      const profissional = el.form.elements.profissional;
      if (!profissional.value.trim()) profissional.value = consultaDe({ consultaId: el.value })?.profissional ?? '';
    } else if (el.name === 'medicoId') {
      if (!el.value) return; // sem vínculo: mantém o que está escrito
      preencherComMedico(el.form, medicoPorId(el.value), medicoPorId(el.dataset.anterior));
      el.dataset.anterior = el.value;
    } else if (el.closest('[data-preferencia]')) {
      preferencias[el.name] = el.value;
      localStorage.setItem(el.name, el.value);
      aplicarPreferencias();
    } else if (el.closest('[data-opcoes-resumo]')) {
      if (el.name === 'periodo') opcoesResumo.periodo = el.value;
      else if (el.name === 'imagens') opcoesResumo.imagens = el.checked;
      else opcoesResumo.tipos[el.checked ? 'add' : 'delete'](el.value);
      $('#folha').innerHTML = folhaResumo();
    }
  } catch (erro) { tratarErro(erro); }
});

// Links do app não fazem sentido no papel nem no PDF
addEventListener('beforeprint', () => $$('#folha a[href]').forEach(a => {
  a.dataset.href = a.getAttribute('href');
  a.removeAttribute('href');
}));
addEventListener('afterprint', () => $$('#folha a[data-href]').forEach(a => {
  a.setAttribute('href', a.dataset.href);
}));

aplicarPreferencias();
async function iniciar() {
  try {
    await recarregar();
  } catch (erro) {
    console.error(erro);
    $('#tela').innerHTML = '<div class="vazio"><p>Este navegador não permite guardar dados. Saia do modo anônimo ou use outro navegador.</p></div>';
    return;
  }
  // O endereço com ?exemplo já abre com o histórico fictício (pergunta antes, se houver dados)
  const pediuExemplo = new URLSearchParams(location.search).has('exemplo');
  if (pediuExemplo) history.replaceState(null, '', location.pathname + location.hash);
  desenhar();
  if (pediuExemplo) await acoes.exemplo(document.createElement('button'));
}
iniciar().catch(tratarErro);
