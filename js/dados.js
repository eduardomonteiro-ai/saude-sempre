/* Armazenamento local (IndexedDB), cópia de segurança e conversão de formatos antigos.
   Nada sai do aparelho: não há servidor nesta versão. */
'use strict';

const Dados = (() => {
  const TIPOS_REGISTRO = ['consulta', 'exame', 'medicamento', 'vacina', 'cirurgia'];
  const CAMPOS_REGISTRO = ['titulo', 'data', 'hora', 'profissional', 'local', 'dose', 'motivo', 'notas'];
  const SITUACOES_EXAME = ['pedido', 'realizado', 'resultado'];
  const CATEGORIAS_EXAME = ['urina', 'coracao', 'endoscopia', 'imagem', 'olhos', 'sangue', 'outros'];
  const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
  const CAMPOS_PERFIL = ['nome', 'nascimento', 'sangue', 'alergias'];
  const LISTAS_PERFIL = {
    convenios: ['nome', 'numero'],
    contatos: ['nome', 'parentesco', 'telefone'],
    implantes: ['nome', 'detalhe'],
    familia: ['nome', 'parente'],
  };

  const CAMPOS_MEDICO = ['id', 'nome', 'especialidade', 'registro', 'local', 'telefone', 'notas'];

  let conexao;

  function abrir() {
    conexao ??= new Promise((ok, falha) => {
      const req = indexedDB.open('saude-sempre', 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('registros', { keyPath: 'id' });
        req.result.createObjectStore('perfil');
      };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => falha(req.error);
    });
    return conexao;
  }

  // Executa `fn` numa transação e só resolve quando ela foi realmente gravada.
  async function transacao(modo, fn) {
    const db = await abrir();
    return new Promise((ok, falha) => {
      const tx = db.transaction(['registros', 'perfil'], modo);
      const req = fn(tx.objectStore('registros'), tx.objectStore('perfil'));
      tx.oncomplete = () => ok(req?.result);
      tx.onerror = tx.onabort = () => falha(tx.error);
    });
  }

  const listar = () => transacao('readonly', r => r.getAll());
  async function obterPerfil() {
    const p = await transacao('readonly', (_, perfis) => perfis.get('eu'));
    return p && normalizarPerfil(p);
  }
  const salvar = registro => transacao('readwrite', r => r.put(registro));
  // Excluir uma consulta mantém os exames pedidos nela, apenas sem o vínculo.
  const excluir = id => transacao('readwrite', r => {
    r.delete(id);
    r.getAll().onsuccess = e => e.target.result
      .filter(x => x.consultaId === id)
      .forEach(x => r.put({ ...x, consultaId: '' }));
  });
  const salvarPerfil = perfil => transacao('readwrite', (_, p) => p.put(perfil, 'eu'));
  // Perfil (onde fica o cadastro de médicos) e consultas afetadas mudam juntos ou não mudam
  const salvarComPerfil = (perfil, alterados) => transacao('readwrite', (r, p) => {
    p.put(perfil, 'eu');
    alterados.forEach(x => r.put(x));
  });
  const apagarTudo = () => transacao('readwrite', (r, p) => { r.clear(); p.clear(); });

  const substituirTudo = (perfil, registros) => transacao('readwrite', (r, p) => {
    r.clear();
    p.clear();
    p.put(perfil, 'eu');
    registros.forEach(x => r.put(x));
  });

  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

  const tipoAceito = tipo => /^image\//.test(tipo) || tipo === 'application/pdf';

  /* ---------- Backup ---------- */

  const paraDataURL = blob => new Promise((ok, falha) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(leitor.result);
    leitor.onerror = () => falha(leitor.error);
    leitor.readAsDataURL(blob);
  });

  async function exportar() {
    const [perfil, registros] = await Promise.all([obterPerfil(), listar()]);
    const saida = [];
    for (const r of registros) {
      const anexos = [];
      for (const a of r.anexos) {
        anexos.push({ nome: a.nome, tipo: a.tipo, conteudo: await paraDataURL(a.blob) });
      }
      saida.push({ ...r, anexos });
    }
    const json = JSON.stringify({ app: 'saude-sempre', versao: 7, perfil, registros: saida });
    return new Blob([json], { type: 'application/json' });
  }

  function escolher(origem, campos) {
    return Object.fromEntries(campos.map(c =>
      [c, typeof origem?.[c] === 'string' ? origem[c] : '']));
  }

  // Sugestão inicial de destaque no cabeçalho; a pessoa sempre pode mudar no perfil.
  // É uma lista de termos comuns, não uma classificação clínica.
  const TERMOS_ATENCAO = /hipertens|press[aã]o alta|diabet|card[ií]a|cora[cç][aã]o|infarto|arritmia|marca-?passo|\bavc\b|derrame|epilep|convuls|\basma\b|\bdpoc\b|enfisema|\brenal|\brins?\b|c[aâ]ncer|tumor|hemofilia|trombose|transplant|alzheimer/i;
  const pedeAtencao = nome => TERMOS_ATENCAO.test(nome);

  // Aceita também o formato da versão 0.1, que guardava um único item de cada.
  function normalizarPerfil(p) {
    const antigo = {
      convenios: [{ nome: p?.convenio, numero: p?.cartao }],
      contatos: [{ nome: p?.contatoNome, telefone: p?.contatoTel }],
    };
    const perfil = escolher(p, CAMPOS_PERFIL);
    for (const [lista, campos] of Object.entries(LISTAS_PERFIL)) {
      const itens = Array.isArray(p?.[lista]) ? p[lista] : antigo[lista] ?? [];
      perfil[lista] = itens.map(i => escolher(i, campos)).filter(i => Object.values(i).some(Boolean));
    }
    const condicoes = typeof p?.condicoes === 'string'
      ? p.condicoes.split(/[,;\n]/).map(nome => ({ nome: nome.trim() })) : p?.condicoes ?? [];
    perfil.condicoes = condicoes.map(c => {
      const { nome } = escolher(c, ['nome']);
      return { nome, atencao: typeof c?.atencao === 'boolean' ? c.atencao : pedeAtencao(nome) };
    }).filter(c => c.nome);
    perfil.medicos = (Array.isArray(p?.medicos) ? p.medicos : [])
      .map(m => escolher(m, CAMPOS_MEDICO)).filter(m => m.nome)
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    return perfil;
  }

  // Lê e valida o arquivo por completo antes de qualquer gravação.
  async function lerBackup(arquivo) {
    const bruto = JSON.parse(await arquivo.text());
    if (bruto?.app !== 'saude-sempre' || !Array.isArray(bruto.registros)) {
      throw new Error('Arquivo não reconhecido');
    }
    const perfil = normalizarPerfil(bruto.perfil);
    const novosMedicos = new Map();
    perfil.medicos.forEach(m => {
      const id = novoId();
      novosMedicos.set(m.id, id);
      m.id = id;
    });
    const registros = [];
    const novosIds = new Map(); // id na cópia -> id novo, para refazer os vínculos
    for (const r of bruto.registros) {
      if (!TIPOS_REGISTRO.includes(r.tipo) || !DATA_VALIDA.test(r.data)) {
        throw new Error('Registro inválido no backup');
      }
      const anexos = [];
      for (const a of r.anexos ?? []) {
        if (!tipoAceito(a.tipo) || !String(a.conteudo).startsWith('data:')) {
          throw new Error('Anexo inválido no backup');
        }
        const conteudo = await (await fetch(a.conteudo)).blob();
        anexos.push({
          id: novoId(), nome: String(a.nome), tipo: a.tipo,
          blob: new Blob([conteudo], { type: a.tipo }),
        });
      }
      const id = novoId();
      if (r.tipo === 'consulta') novosIds.set(r.id, id);
      registros.push({
        ...escolher(r, CAMPOS_REGISTRO), id, tipo: r.tipo, emUso: r.emUso === true, anexos,
        consultaId: r.tipo === 'exame' ? r.consultaId : '',
        medicoId: (r.tipo === 'consulta' && r.medicoId && novosMedicos.get(r.medicoId)) || '',
        situacao: r.tipo === 'exame' && SITUACOES_EXAME.includes(r.situacao) ? r.situacao : '',
        categoria: r.tipo === 'exame' && CATEGORIAS_EXAME.includes(r.categoria) ? r.categoria : '',
        dataPedido: DATA_VALIDA.test(r.dataPedido) ? r.dataPedido : '',
        agendadoPara: r.situacao === 'pedido' && DATA_VALIDA.test(r.agendadoPara) ? r.agendadoPara : '',
      });
    }
    registros.forEach(r => { r.consultaId = novosIds.get(r.consultaId) ?? ''; });
    return { perfil, registros };
  }

  /* ---------- Datas ---------- */

  const paraISO = d => {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };
  function dataISO(deslocamentoDias = 0) {
    const d = new Date();
    d.setDate(d.getDate() + deslocamentoDias);
    return paraISO(d);
  }

  return {
    listar, obterPerfil, salvar, excluir, salvarPerfil, salvarComPerfil, apagarTudo, substituirTudo,
    exportar, lerBackup, novoId, tipoAceito, dataISO, paraISO,
    TIPOS_REGISTRO, normalizarPerfil, pedeAtencao,
  };
})();
