/* Dados de exemplo: pessoa, profissionais, locais e resultados fictícios.
   As datas são relativas a hoje, para a agenda e as pendências sempre fazerem sentido. */
'use strict';

const Exemplo = (() => {
  const PERFIL = {
    nome: 'Helena Duarte', nascimento: '1968-04-12', sangue: 'O+', alergias: 'Dipirona',
    condicoes: [
      { nome: 'Hipertensão', atencao: true },
      { nome: 'Diabetes tipo 2', atencao: true },
      { nome: 'Colesterol alto', atencao: false },
      { nome: 'Rinite alérgica', atencao: false },
    ],
    implantes: [{ nome: 'Implante dentário', detalhe: '2021' }],
    familia: [{ parente: 'Mãe', nome: 'Diabetes tipo 2' }, { parente: 'Pai', nome: 'Infarto aos 60 anos' }],
    convenios: [{ nome: 'SUS', numero: '' }, { nome: 'Plano Modelo', numero: '0000 1234' }],
    contatos: [
      { nome: 'Rafael', parentesco: 'Filho', telefone: '(11) 90000-0000' },
      { nome: 'Sônia', parentesco: 'Irmã', telefone: '(11) 90000-0001' },
    ],
  };

  const CARDIO = 'Dra. Lúcia Prado';
  const CLINICO = 'Dr. Marcos Leal';
  const ENDOCRINO = 'Dra. Camila Rocha';
  const GINECO = 'Dra. Renata Dias';
  const OFTALMO = 'Dr. Ivo Sales';
  const LAB = 'Laboratório Modelo';

  // [nome, especialidade, local, telefone, registro, notas]
  // Só os principais: os demais profissionais das consultas aparecem no app como sugestão de cadastro.
  const MEDICOS = [
    [CARDIO, 'Cardiologia', 'Clínica Central', '(11) 90000-0010', 'CRM 000001 (fictício)', 'Pede as medições de pressão dos últimos 15 dias.'],
    [CLINICO, 'Clínica geral', 'UBS Jardim', '(11) 90000-0011', 'CRM 000002 (fictício)', 'Acompanha o histórico completo.'],
    [ENDOCRINO, 'Endocrinologia', 'Clínica Central', '(11) 90000-0012', 'CRM 000003 (fictício)', 'Atende às terças e quintas.'],
    [GINECO, 'Ginecologia', 'Hospital Modelo', '(11) 90000-0013', 'CRM 000004 (fictício)', ''],
    [OFTALMO, 'Oftalmologia', 'Instituto da Visão', '(11) 90000-0014', 'CRM 000005 (fictício)', 'Ir com acompanhante quando for dilatar a pupila.'],
    ['Dra. Paula Reis', 'Dentista', 'Odonto Bairro', '(11) 90000-0015', 'CRO 000006 (fictício)', ''],
  ];

  // [chave, dias, hora, título, profissional, local, notas]
  const CONSULTAS = [
    ['c-cardio-prox', 9, '14:30', 'Cardiologia', CARDIO, 'Clínica Central', 'Levar o hemograma e as medições de pressão dos últimos 15 dias.'],
    ['c-endo-prox', 23, '10:15', 'Endocrinologia', ENDOCRINO, 'Clínica Central', 'Levar o resultado da hemoglobina glicada.'],
    ['c-oftalmo-prox', 41, '16:00', 'Oftalmologia', OFTALMO, 'Instituto da Visão', 'Retorno anual. Ir com acompanhante, pois a pupila será dilatada.'],
    ['c-clinico', -24, '09:00', 'Clínica geral', CLINICO, 'UBS Jardim', 'Pressão 13 por 8. Pediu exames de rotina e retorno à cardiologia.'],
    ['c-nutri', -88, '11:00', 'Nutrição', 'Beatriz Nunes', 'UBS Jardim', 'Plano alimentar com menos sal e menos açúcar. Caminhar 30 minutos por dia.'],
    ['c-endo', -95, '10:00', 'Endocrinologia', ENDOCRINO, 'Clínica Central', 'Manter a metformina. Repetir a hemoglobina glicada em três meses.'],
    ['c-cardio', -118, '15:00', 'Cardiologia', CARDIO, 'Clínica Central', 'Pressão 14 por 9. Pediu eletrocardiograma.'],
    ['c-dentista', -150, '08:30', 'Dentista', 'Dra. Paula Reis', 'Odonto Bairro', 'Limpeza. Avisar sobre o diabetes antes de qualquer procedimento.'],
    ['c-garganta', -206, '19:20', 'Pronto atendimento', CLINICO, 'UBS Jardim', 'Dor de garganta e febre. Sem dipirona, por causa da alergia.'],
    ['c-endo-1', -281, '10:30', 'Endocrinologia', ENDOCRINO, 'Clínica Central', 'Diagnóstico de diabetes tipo 2. Início da metformina.'],
    ['c-gineco', -300, '14:00', 'Ginecologia', GINECO, 'Hospital Modelo', 'Consulta de rotina. Pediu mamografia, preventivo e densitometria.'],
    ['c-oftalmo', -330, '16:30', 'Oftalmologia', OFTALMO, 'Instituto da Visão', 'Novo grau dos óculos. Sem alteração na retina.'],
    ['c-cardio-1', -395, '15:30', 'Cardiologia', CARDIO, 'Clínica Central', 'Diagnóstico de hipertensão. Início da losartana.'],
    ['c-dermato', -412, '09:40', 'Dermatologia', 'Dra. Elisa Moura', 'Clínica Central', 'Indicou a retirada de um sinal nas costas.'],
    ['c-orto', -520, '13:00', 'Ortopedia', 'Dr. Tiago Bento', 'Hospital Modelo', 'Dor no joelho direito. Encaminhou para fisioterapia.'],
    ['c-clinico-1', -610, '08:00', 'Clínica geral', CLINICO, 'UBS Jardim', 'Consulta de rotina.'],
    ['c-cirurgiao', -2340, '11:30', 'Cirurgia geral', 'Dr. Paulo Neri', 'Hospital Modelo', 'Avaliação antes da cirurgia da vesícula.'],
  ];

  // [consulta de origem, situação, dias, título, local, notas, linhas do laudo]
  // Nos pedidos, "dias" é a data marcada (ou null, se ainda não marcou).
  const EXAMES = [
    ['c-clinico', 'pedido', 3, 'Glicemia de jejum', LAB, 'Jejum de 8 horas.'],
    ['c-endo', 'pedido', 3, 'Hemoglobina glicada', LAB, 'Coletar junto com a glicemia.'],
    ['c-clinico', 'pedido', null, 'MAPA (pressão por 24 horas)', '', 'Falta marcar.'],
    ['c-clinico', 'realizado', -4, 'Creatinina', LAB, ''],
    ['c-clinico', 'realizado', -6, 'Ultrassom de abdome', 'Clínica Central', 'Resultado previsto em dez dias.'],
    ['c-clinico', 'resultado', -17, 'Hemograma completo', LAB, 'Mostrar na cardiologia.',
      [['Hemácias', '4,6 milhões/mm³'], ['Hemoglobina', '13,4 g/dL'], ['Hematócrito', '40 %'], ['Leucócitos', '6.800 /mm³'], ['Plaquetas', '245.000 /mm³']]],
    ['c-endo', 'resultado', -92, 'Colesterol total e frações', LAB, 'LDL 128 mg/dL.',
      [['Colesterol total', '205 mg/dL'], ['HDL', '49 mg/dL'], ['LDL', '128 mg/dL'], ['Triglicerídeos', '140 mg/dL']]],
    ['c-endo', 'resultado', -92, 'Hemoglobina glicada', LAB, 'Resultado de 7,1 %.', [['Hemoglobina glicada (HbA1c)', '7,1 %']]],
    ['c-endo', 'resultado', -92, 'Urina tipo 1', LAB, ''],
    ['c-cardio', 'resultado', -112, 'Eletrocardiograma', 'Clínica Central', 'Levar na próxima consulta de cardiologia.'],
    ['c-endo-1', 'resultado', -275, 'Glicemia de jejum', LAB, 'Resultado de 132 mg/dL.', [['Glicose', '132 mg/dL']]],
    ['c-endo-1', 'resultado', -275, 'TSH', LAB, ''],
    ['c-gineco', 'resultado', -284, 'Densitometria óssea', 'Hospital Modelo', ''],
    ['c-gineco', 'resultado', -290, 'Mamografia', 'Hospital Modelo', 'Repetir conforme orientação médica.'],
    ['c-gineco', 'resultado', -292, 'Preventivo (Papanicolau)', 'Hospital Modelo', ''],
    ['c-oftalmo', 'resultado', -327, 'Fundo de olho', 'Instituto da Visão', ''],
    ['c-cardio-1', 'resultado', -381, 'Ecocardiograma', 'Clínica Central', ''],
    ['c-orto', 'resultado', -514, 'Raio X do joelho direito', 'Hospital Modelo', ''],
    ['c-clinico-1', 'resultado', -600, 'Hemograma completo', LAB, ''],
  ];

  // [em uso, dias, título, como tomar, motivos, profissional, notas]
  const REMEDIOS = [
    [true, -395, 'Losartana 50 mg', '1 comprimido pela manhã', 'Controle da pressão alta', CARDIO, ''],
    [true, -281, 'Metformina 850 mg', '1 comprimido após o almoço e o jantar', 'Diabetes tipo 2', ENDOCRINO, 'Tomar com alimento.'],
    [true, -118, 'Hidroclorotiazida 25 mg', '1 comprimido pela manhã', 'Controle da pressão alta', CARDIO, ''],
    [true, -88, 'Sinvastatina 20 mg', '1 comprimido à noite', 'Colesterol alto', ENDOCRINO, ''],
    [true, -24, 'Loratadina 10 mg', '1 comprimido à noite', 'Rinite alérgica', CLINICO, ''],
    [false, -206, 'Amoxicilina 500 mg', 'De 8 em 8 horas, por 7 dias', 'Infecção de garganta', CLINICO, 'Tratamento completo.'],
    [false, -275, 'Vitamina D', '1 cápsula por semana, por 8 semanas', 'Reposição indicada em consulta', ENDOCRINO, 'Tratamento completo.'],
    [false, -520, 'Paracetamol 750 mg', 'Se houver dor, conforme a receita', 'Dor no joelho', 'Dr. Tiago Bento', 'Usado por poucos dias.'],
    [false, -2298, 'Omeprazol 20 mg', '1 cápsula em jejum, por 30 dias', 'Recuperação da cirurgia da vesícula', 'Dr. Paulo Neri', ''],
  ];

  // [dias, título, dose, local]
  const VACINAS = [
    [16, 'Herpes-zóster', '1ª dose', 'Clínica Central'],
    [-230, 'Influenza (gripe)', 'Dose anual', 'UBS Jardim'],
    [-405, 'Covid-19', 'Reforço', 'UBS Jardim'],
    [-595, 'Influenza (gripe)', 'Dose anual', 'UBS Jardim'],
    [-905, 'Dupla adulto (difteria e tétano)', 'Reforço', 'UBS Jardim'],
    [-1500, 'Hepatite B', '3ª dose', 'UBS Jardim'],
    [-1620, 'Hepatite B', '2ª dose', 'UBS Jardim'],
    [-1652, 'Hepatite B', '1ª dose', 'UBS Jardim'],
    [-2905, 'Febre amarela', 'Dose única', 'UBS Jardim'],
  ];

  // [dias, hora, título, motivo, profissional, local, notas]
  const CIRURGIAS = [
    [-398, '08:00', 'Retirada de sinal nas costas', 'Indicação da dermatologia', 'Dra. Elisa Moura', 'Clínica Central', 'Anestesia local. Pontos retirados em 12 dias.'],
    [-2300, '07:30', 'Retirada da vesícula', 'Pedras na vesícula', 'Dr. Paulo Neri', 'Hospital Modelo', 'Por vídeo, com anestesia geral. Sem complicações.'],
    [-10900, '', 'Cesariana', 'Parto', '', 'Maternidade Modelo', 'Anestesia raquidiana.'],
  ];

  // Evita fins de semana, Natal e Ano-Novo
  function diaUtil(deslocamento) {
    const d = new Date();
    d.setDate(d.getDate() + deslocamento);
    const semAtendimento = () => [0, 6].includes(d.getDay()) || ['12-25', '01-01'].includes(Dados.paraISO(d).slice(5));
    while (semAtendimento()) d.setDate(d.getDate() + (deslocamento > 0 ? 1 : -1));
    return Dados.paraISO(d);
  }

  function laudo(titulo, linhas) {
    const c = document.createElement('canvas');
    c.width = 900; c.height = 1200;
    const g = c.getContext('2d');
    const escrever = (texto, x, y, fonte, cor) => { g.font = fonte; g.fillStyle = cor; g.fillText(texto, x, y); };
    g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 1200);
    escrever(titulo, 70, 120, 'bold 44px sans-serif', '#1b2140');
    escrever('Documento fictício, apenas para demonstração', 70, 170, '26px sans-serif', '#59607d');
    linhas.forEach(([nome, valor], i) => {
      const y = 290 + i * 90;
      escrever(nome, 70, y, '32px sans-serif', '#1b2140');
      escrever(valor, 580, y, '32px sans-serif', '#1b2140');
      g.fillStyle = '#d5dae8'; g.fillRect(70, y + 28, 760, 2);
    });
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  }

  async function carregar() {
    const novo = campos => ({
      id: Dados.novoId(), titulo: '', data: '', hora: '', profissional: '', local: '', dose: '',
      motivo: '', notas: '', emUso: false, anexos: [], ...campos,
    });
    const medicos = MEDICOS.map(([nome, especialidade, local, telefone, registro, notas]) =>
      ({ id: Dados.novoId(), nome, especialidade, local, telefone, registro, notas }));
    const medicoId = nome => medicos.find(m => m.nome === nome)?.id ?? '';
    const consultas = new Map(CONSULTAS.map(([chave, dias, hora, titulo, profissional, local, notas]) =>
      [chave, novo({ tipo: 'consulta', data: diaUtil(dias), hora, titulo, profissional, local, notas, medicoId: medicoId(profissional) })]));

    const exames = await Promise.all(EXAMES.map(async ([origem, situacao, dias, titulo, local, notas, linhas]) => {
      const consulta = consultas.get(origem);
      const pedido = situacao === 'pedido';
      const arquivo = semNome => semNome.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-').toLowerCase();
      return novo({
        tipo: 'exame', titulo, situacao, local, notas, consultaId: consulta.id, profissional: consulta.profissional,
        data: pedido ? consulta.data : diaUtil(dias),
        dataPedido: pedido ? '' : consulta.data,
        agendadoPara: pedido && dias !== null ? diaUtil(dias) : '',
        anexos: linhas ? [{ id: Dados.novoId(), nome: arquivo(titulo) + '.png', tipo: 'image/png', blob: await laudo(titulo, linhas) }] : [],
      });
    }));

    await Dados.substituirTudo({ ...structuredClone(PERFIL), medicos }, [
      ...consultas.values(),
      ...exames,
      ...REMEDIOS.map(([emUso, dias, titulo, dose, motivo, profissional, notas]) =>
        novo({ tipo: 'medicamento', emUso, data: diaUtil(dias), titulo, dose, motivo, profissional, notas })),
      ...VACINAS.map(([dias, titulo, dose, local]) =>
        novo({ tipo: 'vacina', data: diaUtil(dias), titulo, dose, local })),
      ...CIRURGIAS.map(([dias, hora, titulo, motivo, profissional, local, notas]) =>
        novo({ tipo: 'cirurgia', data: diaUtil(dias), hora, titulo, motivo, profissional, local, notas })),
    ]);
  }

  return { carregar };
})();
