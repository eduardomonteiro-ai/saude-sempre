# Saúde Sempre

App para o paciente guardar o próprio histórico de saúde (consultas, exames, remédios, vacinas e cirurgias) e apresentá-lo a qualquer médico.

**Acesse:** https://eduardomonteiro-ai.github.io/saude-sempre/

**Versão:** protótipo 0.12 · **Perfil atendido:** paciente / usuário comum · **Plataforma:** webapp para computador e celular, instalável e com uso sem internet

## Sumário

1. [Como abrir](#como-abrir)
2. [Problema e objetivo](#problema-e-objetivo)
3. [Funcionalidades](#funcionalidades)
4. [Telas e navegação](#telas-e-navegação)
5. [Regras de negócio](#regras-de-negócio)
6. [Modelo de dados](#modelo-de-dados)
7. [Requisitos não funcionais](#requisitos-não-funcionais)
8. [Arquitetura](#arquitetura)
9. [Limites conhecidos](#limites-conhecidos)
10. [Roteiro de testes](#roteiro-de-testes)
11. [Próximas versões](#próximas-versões)
12. [Decisões em aberto](#decisões-em-aberto)
13. [Histórico de versões](#histórico-de-versões)

## Como abrir

É preciso ter o Python instalado, usado apenas como servidor local. No Windows, dê dois cliques em um dos atalhos:

- `abrir.bat`: abre o app com os dados que já estão no seu navegador.
- `abrir-exemplo.bat`: abre o app com os dados de exemplo. Se já houver dados, pergunta antes de substituir.

Deixe a janela preta aberta enquanto usar o app. Em outros sistemas, ou pelo terminal:

```powershell
python servidor.py
```

O endereço é http://localhost:5173. Na primeira tela, "Explorar com dados de exemplo" carrega uma pessoa fictícia, com 57 registros ao longo dos anos e 6 médicos cadastrados. Depois, o exemplo pode ser recarregado em Ajustes.

### Instalar

Abra https://eduardomonteiro-ai.github.io/saude-sempre/ no aparelho em que quer instalar. Cada envio para a branch `main` atualiza esse endereço.

- **Android e computador (Chrome ou Edge):** Ajustes > Instalar, ou o menu do navegador.
- **iPhone e iPad (Safari):** Compartilhar > Adicionar à Tela de Início. O app instalado tem dados separados dos do Safari; se já houver cadastro, leve-o com a cópia de segurança.

### Abriu sem os meus dados?

Os dados ficam em cada navegador, separadamente. O que foi cadastrado no Chrome não aparece no Edge, na janela anônima nem no painel do Claude. O mesmo vale para `localhost`, `127.0.0.1` e o arquivo `index.html` aberto direto: cada um tem seus próprios dados. Para levar o histórico de um para outro, use Ajustes > "Salvar cópia" e depois "Restaurar uma cópia".

## Problema e objetivo

Exames em papel se perdem, resultados ficam espalhados entre laboratórios e, a cada médico novo, o paciente precisa lembrar tudo de cabeça.

O app deve permitir que a pessoa:

- guarde um exame em poucos toques, inclusive por foto;
- encontre qualquer registro rapidamente;
- saiba o que está pendente e o que vem pela frente: exames por fazer, resultados a receber e compromissos;
- leve ao médico um resumo organizado.

O app **organiza informações fornecidas pelo paciente**. Ele não interpreta resultados, não dá diagnóstico e não substitui orientação médica.

## Funcionalidades

| Código | Funcionalidade | Situação |
|---|---|---|
| F01 | Registrar, editar, buscar e excluir consultas, exames, remédios, vacinas e cirurgias | Pronta |
| F02 | Anexar fotos e PDFs aos registros | Pronta |
| F03 | Fotografar um exame ou enviar um PDF pelo botão "+" e completar os dados depois | Pronta |
| F04 | Perfil com várias condições de saúde, convênios e contatos de emergência | Pronta |
| F05 | Vincular o exame à consulta em que foi pedido | Pronta |
| F06 | Acompanhar a situação do exame: pedido, realizado e com resultado | Pronta |
| F07 | Tela inicial com remédios em uso, agenda da semana e exames pendentes | Pronta |
| F08 | Resumo para o médico: imprimir, salvar em PDF ou enviar como texto | Pronta |
| F09 | Cópia de segurança em arquivo, com restauração | Pronta |
| F10 | Tamanho do texto e tema claro ou escuro | Pronta |
| F11 | Instalar no celular ou computador e usar sem internet | Pronta |
| F12 | Bloqueio por PIN ou biometria | Planejada |
| F13 | Conta e sincronização entre aparelhos | Planejada |
| F14 | Lembretes de consultas, retornos e remédios | Planejada |
| F15 | Agente integrado para relatórios, lacunas e sugestões | Planejada |
| F16 | Visão do médico | Planejada |
| F17 | Agenda mensal com as ocorrências de cada dia e inclusão pela data | Pronta |
| F18 | Destaque, no cabeçalho, das condições de saúde que merecem atenção | Pronta |
| F19 | Levar compromissos para o calendário do aparelho, que envia o aviso | Pronta |
| F21 | Implantes e dispositivos, histórico familiar e parentesco dos contatos, também no resumo para o médico | Pronta |
| F20 | Meus Médicos: cadastro de profissionais que preenche e fica vinculado às consultas | Pronta |
| F22 | Filtrar exames por período e tipo, com a lista separada por ano e mês | Pronta |

## Telas e navegação

A barra inferior dá acesso a Início, Registros, "+", Médico e Ajustes. Ela some nos formulários, para evitar saída acidental.

| Tela | Endereço | Conteúdo |
|---|---|---|
| Boas-vindas | (sem perfil salvo) | Nome para começar ou dados de exemplo |
| Início | `#/inicio` | Dados essenciais, condições de atenção, remédios em uso, agenda, atalhos e últimos registros |
| Agenda | `#/agenda/<AAAA-MM-DD>` | Calendário do mês e detalhes do dia escolhido |
| Registros | `#/registros/<tipo>` | Categorias na lateral, busca e cartões por ano |
| Exames | `#/registros/exame` | Filtros de período, tipo e situação, com cartões por ano e mês |
| Exames por situação | `#/registros/exame/<situação>` | Lista filtrada, aberta também pelas pendências do início |
| Meus Médicos | `#/registros/medico` | Profissionais cadastrados, busca e sugestões a partir das consultas |
| Médico cadastrado | `#/medico/<id>` | Contato, consultas vinculadas e atalho para nova consulta |
| Cadastro de médico | `#/novo-medico`, `#/editar-medico/<id>` | Formulário; `#/novo-medico/<id da consulta>` aproveita os dados da consulta |
| Detalhe | `#/registro/<id>` | Dados, etapas do exame, exames pedidos na consulta e anexos |
| Novo | `#/novo/<tipo>` | Formulário; `#/novo/exame/<id da consulta>` já vem vinculado, `#/novo/consulta/<id do médico>` já vem com o médico e `#/novo/<tipo>/<AAAA-MM-DD>` já vem com a data |
| Editar | `#/editar/<id>` | Mesmo formulário, preenchido |
| Médico | `#/resumo` | Filtros, prévia do resumo e ações de envio |
| Perfil | `#/perfil` | Quatro partes: Dados básicos, Minha saúde, Convênios e Emergência. Salvar vale para todas |
| Ajustes | `#/ajustes` | Aparência, cópia de segurança e exclusão dos dados |

## Regras de negócio

### Situação do exame

| Situação | Significado | Data principal | Próxima ação oferecida |
|---|---|---|---|
| `pedido` | O médico pediu, ainda não foi feito | Data do pedido | "Já fiz este exame" |
| `realizado` | Feito, aguardando resultado | Data da realização | "Recebi o resultado" |
| `resultado` | Resultado recebido | Data da realização | Nenhuma |

- **RN01.** A situação é obrigatória ao salvar um exame.
- **RN02.** Um exame criado a partir da consulta começa como `pedido`, com a data da consulta, se ela já aconteceu. Um exame criado por foto ou PDF, no botão "+", começa como `resultado`. Nos demais casos, a pessoa escolhe.
- **RN03.** Quando o exame deixa de ser `pedido`, a data do pedido é preservada em `dataPedido`.
- **RN04.** São pendentes os exames `pedido` e `realizado`. Eles aparecem na seção "Agenda" do início.
- **RN05.** Exames cadastrados antes da versão 0.6 ficam "sem situação". O app não supõe nada: eles não contam como pendência até a pessoa informar.
- **RN06.** Um exame realizado ou com resultado não aceita data futura.

### Filtros e tipo de exame

- **RN31.** O tipo do exame (sangue, urina e fezes, imagem, coração e pressão, endoscopia, olhos ou outros) é identificado por palavras do nome. A escolha feita pela pessoa no formulário sempre vale. O tipo aparece entre parênteses depois do nome, nos cartões, exceto "Outros".
- **RN32.** Período, tipo, situação e busca se somam. As quantidades ao lado de cada situação seguem o período e o tipo escolhidos.
- **RN33.** O período usa a data que aparece no cartão: a do pedido ou a da realização. Em "Por datas", é possível preencher só o início ou só o fim.
- **RN34.** Os filtros continuam ao abrir um exame e voltar, e são limpos ao passar pelo Início.

### Vínculo entre exame e consulta

- **RN07.** Um exame pode ter no máximo uma consulta de origem. Uma consulta pode ter vários exames.
- **RN08.** Excluir a consulta mantém os exames e seus anexos, apenas sem o vínculo.

### Meus Médicos

- **RN25.** Escolher um médico na consulta preenche especialidade, profissional e local. O que a pessoa já tinha escrito em especialidade e local é mantido.
- **RN26.** Digitar o nome de alguém já cadastrado cria o vínculo; trocar o nome desfaz.
- **RN27.** Ao cadastrar um médico, as consultas antigas com o mesmo nome, sem vínculo, passam a fazer parte do cadastro. O app avisa quantas foram vinculadas.
- **RN28.** A consulta guarda uma cópia dos dados. Mudar o local no cadastro vale só para as próximas consultas; corrigir o nome vale para todos os registros daquele profissional.
- **RN29.** Excluir um médico mantém as consultas, apenas sem o vínculo.
- **RN30.** Não é possível cadastrar duas vezes o mesmo nome com a mesma especialidade.

### Agenda e resumo

- **RN09.** Consultas, cirurgias e vacinas com data futura aparecem como "Agendada". O compromisso mais próximo, incluindo exames marcados, vai para o início.
- **RN10.** O resumo não inclui o que tem data futura.
- **RN11.** Remédios em uso e exames pendentes entram no resumo mesmo fora do período escolhido, desde que sua categoria esteja marcada.
- **RN12.** O resumo informa que os dados foram fornecidos pelo próprio paciente.

- **RN16.** Um exame `pedido` pode ter uma data marcada (`agendadoPara`). Ela é apagada quando o exame é realizado.
- **RN17.** Na agenda, um exame aparece no dia do pedido, no dia marcado e no dia da realização. Um remédio aparece apenas no dia em que começou.
- **RN18.** Adicionar um exame em um dia futuro cria um pedido marcado para aquele dia.

### Calendário do aparelho

- **RN21.** Consultas, cirurgias e vacinas futuras e exames com data marcada podem ir para o calendário. Um site não tem acesso direto a ele, então a pessoa confirma cada inclusão.
- **RN22.** Há dois caminhos: abrir o Google Agenda já preenchido, com os avisos padrão da conta, ou baixar um arquivo `.ics` (iPhone, Outlook e outros), com avisos 1 dia e 2 horas antes. Sem horário, o evento ocupa o dia inteiro e o aviso é ao meio-dia da véspera.
- **RN23.** Vão para o calendário o nome, a data, o profissional e o local. Anotações e anexos nunca são enviados.
- **RN24.** O evento é uma cópia: mudar ou excluir o registro no app não altera o calendário.

### Condições que merecem atenção

- **RN19.** A pessoa decide quais condições aparecem no cabeçalho, marcando-as no perfil.
- **RN20.** O app sugere o destaque ao reconhecer termos comuns, como hipertensão, diabetes, asma, câncer e problemas do coração. É uma sugestão por palavras, não uma avaliação de gravidade, e a escolha da pessoa sempre vale.

### Proteção contra perda

- **RN13.** Sair de um formulário alterado pede confirmação.
- **RN14.** Excluir um registro, apagar tudo e restaurar uma cópia pedem confirmação.
- **RN15.** A cópia é validada por inteiro antes de substituir os dados atuais.

## Modelo de dados

Banco local IndexedDB `saude-sempre`, com as coleções `registros` e `perfil`. Datas usam o formato `AAAA-MM-DD`.

### Registro

| Campo | Tipo | Usado em | Descrição |
|---|---|---|---|
| `id` | texto | todos | Identificador gerado no aparelho |
| `tipo` | texto | todos | `consulta`, `exame`, `medicamento`, `vacina` ou `cirurgia` |
| `titulo` | texto | todos | Especialidade, nome do exame, do remédio etc. (obrigatório) |
| `data` | data | todos | Data principal (obrigatória) |
| `hora` | texto | consulta, cirurgia | `HH:MM` |
| `profissional` | texto | todos, exceto vacina | Quem atendeu, pediu, receitou ou operou |
| `local` | texto | todos, exceto remédio | Clínica, laboratório, hospital ou posto |
| `dose` | texto | remédio, vacina | Como tomar ou qual dose |
| `motivo` | texto | remédio, cirurgia | Motivos do uso ou da cirurgia |
| `emUso` | sim/não | remédio | Se aparece em "Remédios em uso" |
| `situacao` | texto | exame | `pedido`, `realizado` ou `resultado` |
| `categoria` | texto | exame | Tipo escolhido pela pessoa; vazio quando é identificado pelo nome |
| `dataPedido` | data | exame | Data do pedido, depois que o exame é feito |
| `agendadoPara` | data | exame | Data marcada, enquanto a situação for `pedido` |
| `consultaId` | texto | exame | Consulta em que foi pedido |
| `medicoId` | texto | consulta | Médico escolhido em Meus Médicos |
| `notas` | texto | todos | Observações |
| `anexos` | lista | todos | `id`, `nome`, `tipo` e conteúdo do arquivo (imagem ou PDF) |

### Perfil

| Campo | Tipo |
|---|---|
| `nome` (obrigatório), `nascimento`, `sangue`, `alergias` | texto |
| `condicoes` | lista de `{ nome, atencao }`; `atencao` indica destaque no cabeçalho |
| `convenios` | lista de `{ nome, numero }` |
| `implantes` | lista de `{ nome, detalhe }` |
| `familia` | lista de `{ parente, nome }`; `nome` é a condição do familiar |
| `contatos` | lista de `{ nome, parentesco, telefone }` |
| `medicos` | lista de `{ id, nome, especialidade, local, telefone, registro, notas }`; `registro` é o CRM ou equivalente |

### Cópia de segurança

Arquivo JSON com `app`, `versao` (hoje 7), `perfil` e `registros`, incluindo os anexos. Cópias das versões anteriores continuam aceitas. Na restauração, registros e médicos recebem novos identificadores e os vínculos são refeitos.

## Requisitos não funcionais

- **Funcionamento sem internet:** depois da primeira abertura, o app inteiro fica guardado no aparelho.
- **Computador:** a partir de 960 px de largura, o menu vai para a lateral e as telas usam colunas.
- **Privacidade:** nenhum dado sai do aparelho, a não ser quando a pessoa exporta, imprime, compartilha ou adiciona um compromisso ao calendário.
- **Acessibilidade:** texto em até 130%, tema escuro, uso por teclado, rótulos para leitores de tela e situações sempre indicadas por texto, não só por cor. Ainda não houve avaliação com leitor de tela nem com usuários.
- **Linguagem:** português simples, sem termos técnicos nas telas.
- **Compatibilidade:** versões atuais de Chrome, Edge, Safari e Firefox são o alvo. Até agora, só houve teste em Chrome e Edge no computador, com tela simulada de celular de 375 × 812.
- **Segurança:** todo texto digitado ou importado é tratado como texto, nunca como código. Só imagens e PDFs são aceitos como anexo. A política de segurança da página (CSP) bloqueia scripts e conexões com outros sites.

## Arquitetura

HTML, CSS e JavaScript puros, sem dependências nem etapa de compilação.

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura da página e política de segurança |
| `manifest.webmanifest`, `icones/` | Nome, cores e ícones do app instalado |
| `sw.js` | Uso sem internet e atualização de versão |
| `css/estilo.css` | Visual, tema escuro e impressão |
| `js/dados.js` | Banco local, cópia de segurança e conversão de formatos antigos |
| `js/exemplo.js` | Dados de exemplo fictícios, com datas relativas a hoje |
| `servidor.py`, `abrir.bat`, `abrir-exemplo.bat` | Servidor local, sem cache, e atalhos para abrir |
| `js/app.js` | Telas, formulários, navegação e ações |

Os formulários e os detalhes são gerados a partir da definição `TIPOS`, em `js/app.js`. Para criar um campo, inclua-o ali e em `CAMPOS_REGISTRO`, em `js/dados.js`, para que ele também entre na cópia de segurança. **Ao publicar uma mudança, altere `VERSAO` em `sw.js`.** Sem isso, quem já abriu o app continua na versão antiga. Um arquivo novo também precisa entrar na lista `ARQUIVOS`.

## Limites conhecidos

- Os dados ficam em um único navegador. Se ele for limpo, só a cópia de segurança recupera o histórico.
- Não há senha no app nem criptografia na cópia. **Evite usar dados reais neste protótipo.**
- PDFs anexados aparecem no resumo apenas pelo nome; fotos podem ser incluídas.
- O app não envia avisos próprios: quem avisa é o calendário do aparelho, e só para os compromissos adicionados a ele. Exames marcados não guardam horário.
- Câmera e impressão ainda não foram testadas em um celular real.

## Roteiro de testes

Use os dados de exemplo.

1. Em Início, toque em "3 exames por fazer", abra um exame e marque "Já fiz este exame". Ele deve passar para "aguardando resultado".
2. Toque em "Recebi o resultado", anexe uma foto e salve. O exame deve sair das pendências e manter a data do pedido.
3. Abra uma consulta, adicione um exame pedido e confira o vínculo nos dois sentidos.
4. Exclua essa consulta. O exame deve continuar guardado, sem vínculo.
5. Salve uma cópia, apague tudo e restaure. Registros, anexos, situações e vínculos devem voltar.
6. Comece a editar um registro e tente voltar. O app deve pedir confirmação.
7. Em Médico, gere o PDF e confira se remédios em uso e exames pendentes estão identificados.
8. Abra a Agenda, avance um mês, escolha um dia futuro e adicione um exame. Ele deve aparecer nesse dia como "Exame marcado".
9. No perfil, marque e desmarque "Destacar no início" em uma condição, em Minha saúde, e confira o cabeçalho do início.
10. Em "+", envie um PDF, salve e abra o documento.
11. Abra uma consulta futura, toque em "Adicionar ao calendário" e confira data, horário e aviso no calendário.
12. Cadastre mais de cinco remédios em uso e role a faixa do início para os lados.
13. Em Meus Médicos, abra um médico e toque em "Nova consulta com este médico". Especialidade, profissional e local devem vir preenchidos.
14. Toque em uma sugestão de "Aparecem nas suas consultas", salve e confira a consulta vinculada.
15. Em Exames, combine período e tipo, abra um exame e volte. Os filtros devem continuar; "Limpar filtros" traz a lista completa.
16. Repita a navegação com texto "Muito grande" e tema escuro.

## Próximas versões

**Etapa 1: uso real no celular**
- PIN ou biometria e cópia protegida por senha (F12)
- Testes com pacientes, inclusive idosos

**Etapa 2: continuidade do cuidado**
- Lembretes e marcação de "tomei hoje" (F14)
- Horário dos exames marcados e previsão de resultado
- Perfis de familiares
- Leitura automática da foto do exame, com conferência pela pessoa

**Etapa 3: serviços conectados**
- Conta e sincronização, com consentimento, criptografia e exclusão planejados conforme a LGPD (F13)
- Visão do médico, com acesso temporário autorizado pelo paciente, por exemplo via QR code (F16)

**Etapa 4: agente integrado (F15)**
1. Relatórios: resumir o histórico, indicando de qual registro veio cada informação.
2. Lacunas: apontar, por exemplo, um exame pedido há muito tempo ou um resultado sem documento. A situação do exame e o vínculo com a consulta já fornecem a base.
3. Sugestões de exames: apresentar como perguntas para levar ao médico, com a fonte da recomendação, nunca como prescrição ou diagnóstico.

Antes da etapa 4: definir servidor e provedor de IA, pedir consentimento específico para enviar dados de saúde, validar as sugestões com profissionais e verificar com apoio jurídico se a função se enquadra como software médico na Anvisa.

## Decisões em aberto

- Uma pessoa poderá cuidar do histórico de familiares? Isso muda o modelo de dados e convém decidir antes da sincronização.
- Além da instalação pelo navegador, o app será publicado nas lojas?
- O médico poderá só consultar ou também registrar informações?
- Como o serviço será mantido: gratuito, assinatura ou parcerias?

## Histórico de versões

| Versão | Mudanças |
|---|---|
| 0.12 | Exames com filtros de período e tipo e separação por ano e mês |
| 0.11 | Perfil dividido em quatro partes, com menos rolagem; implantes, histórico familiar e parentesco dos contatos |
| 0.10 | Meus Médicos, com preenchimento automático da consulta; salvar pelo "+" volta a abrir o registro criado; início redistribuído no computador |
| 0.9 | Compromissos no calendário do aparelho, envio de PDF pelo "+" e faixa de remédios com rolagem |
| 0.8 | Webapp instalável, uso sem internet e layout para computador |
| 0.7 | Agenda, exame com data marcada, condições de atenção no cabeçalho e exemplo com 57 registros |
| 0.6 | Situação do exame, pendências no início, novo visual e especificações neste documento |
| 0.5 | Cabeçalho compacto com idade e seção de remédios em uso |
| 0.4 | Vínculo entre exame e consulta |
| 0.3 | Cirurgias |
| 0.2 | Listas no perfil, atalhos no resumo e motivos do uso dos remédios |
| 0.1 | Primeiro protótipo, a partir do desenho em papel |
