# Validação da primeira entrega

## Atualização — identidade, aviso e resumo para a UBS

- Nome informado gera perfil local vazio; nome coincidente com pessoa fictícia também não vincula registros. Sem nome (visitante), o exemplo de Maria permanece identificado como fictício.
- Aviso discreto de dados de exemplo fictícios em todas as telas pela raiz da aplicação.
- Resumo com sintomas livres, perguntas, exames, pendências e datas do perfil correto; impressão A4 sem navegação ou campos de edição, preservando textos longos e quebras de linha. Documento distingue anotações de registros fictícios, sem interpretação clínica e sem envio externo.
- `npm run build`: aprovado. `npm test`: 29 testes aprovados, incluindo isolamento de identidade, ausência de registros herdados e escape de texto no resumo.
- Conferido no navegador: entrada como Pessoa Exemplo (50 anos), perfil vazio, aba do resumo, dois sintomas fictícios e uma pergunta refletidos na prévia. Impressão física não foi executada.

## Atualização: calendário e testes de prevenção

- `npm test`: 24 testes aprovados em quatro arquivos. Os novos cobrem os limites de idade de cada exame, a pontuação de Fagerström, a virada de mês e o arquivo de calendário.
- Navegador, 1440 px e 375 px: exames por idade, teste do cigarro, sinais na pele, lembrete em janeiro de 2027, arquivo `.ics` e filtro por dia na agenda da equipe. Sem rolagem lateral.
- Aba Prevenção em três passos: idade na espiral de células (com a lista do que é indicado ao lado), exames e vacinas, e aonde ir (cidade, UBS, hospitais mais próximos e mapa). Os hábitos que protegem ficam em Orientações.
- Aba Tipos de câncer: 25 tipos em 6 grupos, com sinais, riscos, prevenção e exame. O quiz saiu: "Você notou algum destes sinais?" mostra a UBS, os hospitais mais próximos e o mapa. Pulmão mantém o teste de Fagerström.
- Cidade padrão Belo Horizonte (MG). Hospitais ordenados pela distância (teste: o primeiro de BH é da própria cidade). Conferido no navegador em 1280 px e 375 px: sem textos de demonstração, cartões da entrada centralizados, calendários centralizados no celular, sem rolagem lateral.
- Boas-vindas com 4 perguntas (nome, idade, cidade, uso) e opção de visitante; entrada com o nome e o card sugerido; Tipos de câncer com lista lateral por grupo (seleção no celular). 25 testes aprovados.
- Aba Sobre (paciente) e janela Sobre a plataforma (equipe). 15 pacientes da equipe com história, sintomas e sessões de exames.
- Links oficiais responderam em 21/12/2026. As regras não passaram por revisão de profissional de saúde.

## Atualização — entrada de demonstração e área do paciente

- `npm run build`: aprovado, com caminhos relativos em `apps/web/dist/`.
- `npm test`: 10 testes aprovados em três arquivos. Incluem perfis derivados de `demo.ts`, exames restritos ao paciente selecionado, identificador inexistente e renderização da entrada sem formulários ou campos de credenciais.
- Navegador: entrada como Maria Silva, consulta dos dois exames próprios, leitura dos avisos, saída para a entrada, entrada da equipe como Ana Silva e saída confirmadas.
- `global.css` e as fontes atuais foram preservados. O novo layout usa os componentes e variáveis existentes.
- Entrega totalmente estática: nenhuma API, banco ou servidor de aplicação criado. A simulação mantém estado apenas em memória; atualizar a página retorna à entrada.
- Para publicar, enviar o conteúdo do build, não o código-fonte. A seleção de perfis não é autenticação real e os dados do bundle são públicos e inteiramente fictícios.

As verificações abaixo documentam o dashboard da entrega anterior.

Referência do cenário: 21/12/2026. Uso exclusivo de dados fictícios.

## Verificações automatizadas

- `npm run build`: TypeScript estrito e build de produção Vite concluídos.
- `npm test`: cinco testes aprovados: reconciliação das contagens, filtros combinados e recorte dos eventos, recorte vazio e soma das unidades, busca sem acentos e escape de CSV.

## Verificações no navegador

- Dashboard com 248 pacientes; 52 exames pendentes, sendo 32 atrasados; 12 encaminhamentos; 184 pacientes em dia (74,2%).
- Filtro UBS Jardim das Flores + últimos sete dias: 20 pacientes, cinco exames pendentes, três atrasados, zero encaminhamentos e 75% em dia.
- Cartão “Exames pendentes”: lista correspondente com 52 registros.
- Busca `VP-1001`: um paciente; abertura do histórico com necessidade de avaliação, comunicação registrada e pendência de encaminhamento.
- Indicadores por unidade: 83 + 83 + 82 pacientes, totalizando 248.
- Central de avisos: contagens correspondentes; marcação de leitura visível na sessão.
- Agenda: 20 retornos fictícios, ordenados por data/hora.
- Exportação da agenda: arquivo CSV baixado; cabeçalho + 20 linhas de dados, UTF-8, campos corretamente delimitados.
- Layout desktop e viewport móvel de 375 × 812: menu lateral recolhido, círculos das unidades em duas colunas, agenda em uma coluna e lista de pacientes em blocos.

## Limites desta validação

Não é uma validação clínica, de conformidade legal ou auditoria completa de acessibilidade/segurança. Não há integração, autenticação, persistência ou envio externo de notificações nesta entrega. Os testes da API, PostgreSQL e autorização serão acrescentados nas etapas correspondentes.
