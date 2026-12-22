# VivaPrevenção — arquitetura e plano de implementação

> Atualização de escopo: a implementação atual é **100% estática**, com entrada de demonstração por botões (paciente/equipe), sem credenciais, API, banco ou servidor de aplicação. A área do paciente usa Maria Silva e a da equipe usa Ana Silva, ambas de `demo.ts`. Há somente dados fictícios e estado em memória. O build pode ser publicado em hospedagem compartilhada, inclusive em subpasta. O plano de backend abaixo permanece como referência histórica, fora do escopo atual. Consulte o README para publicação.

## Escopo e estado da entrega

Etapas 1 e 2: estrutura inicial e dashboard navegável em React + TypeScript. Ambiente exclusivamente demonstrativo com 248 pessoas fictícias, sem CPF, telefone ou dados de pacientes reais. Não há backend, banco, login, envio de mensagens, cadastro ou persistência nesta entrega. O perfil ilustrativo não representa autorização de acesso.

Implementado: identidade visual, layout responsivo, dashboard profissional, quatro indicadores, evolução dos eventos de exame, proporção de acompanhamentos em dia, filtros combinados por unidade e período, busca por nome/identificador/acompanhamento, filtros por situação, paginação, histórico em linha do tempo, agenda demonstrativa, indicadores por unidade, avisos internos e exportação CSV local.

## Arquitetura proposta

```text
Navegador React + TypeScript
          │ HTTPS / JSON
          ▼
API REST Node.js + TypeScript
  Autenticação → autorização por perfil/unidade → validação
  Serviços de pacientes, exames, protocolos e encaminhamentos
          │ consultas parametrizadas / transações
          ▼
PostgreSQL
  Dados assistenciais · histórico · auditoria
          │ fila transacional, em etapa posterior
          ▼
Worker de notificações → canais autorizados
```

Front-end com componentes reutilizáveis, lógica de seleção separada da interface e contratos tipados. Vite é a ferramenta de desenvolvimento e build. A futura API seguirá um monólito modular: permite transações e implantação simples sem introduzir a complexidade de microsserviços nesta fase.

Na etapa da API, selecionar framework Node.js e biblioteca de acesso ao PostgreSQL com versões suportadas e testes de compatibilidade. Preferir provedor OIDC estabelecido para autenticação. A API deve validar identidade, papel e escopo de unidade em cada operação; esconder botões não constitui controle de acesso.

## Estrutura atual e futura

```text
vivaprevencao/
├── package.json                  # workspace e comandos
├── apps/
│   └── web/
│       ├── public/favicon.svg
│       ├── src/
│       │   ├── components/       # marca, diálogo, avatar e situação
│       │   ├── data/             # cenário determinístico fictício
│       │   ├── features/dashboard/
│       │   │   ├── AgendaPanel.tsx
│       │   │   ├── EvolutionChart.tsx
│       │   │   ├── PatientHistoryDialog.tsx
│       │   │   ├── selectors.ts
│       │   │   └── selectors.test.ts
│       │   ├── styles/global.css
│       │   ├── types/index.ts
│       │   ├── App.tsx
│       │   └── main.tsx
│       └── vite.config.ts
└── docs/arquitetura.md

# Criar gradualmente, nas próximas entregas:
apps/api/src/modules/{patients,exams,protocols,referrals,notifications,audit}
apps/api/db/{migrations,seeds}
packages/contracts/src/
```

## Modelo de dados proposto para PostgreSQL

Chaves primárias UUID; datas clínicas em `date`; eventos em `timestamptz`; alterações concorrentes com versão; relações com integridade referencial. O protótipo usa contratos de leitura simplificados e não pretende antecipar todo o schema do banco.

| Entidade                 | Campos principais e relações                                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unidade                  | id, nome, código oficial quando aplicável, ativa                                                                                                                               |
| Usuário                  | id, identificador no provedor de identidade, nome, ativo                                                                                                                       |
| Vínculo de acesso        | usuário, unidade, papel, início/fim de vigência                                                                                                                                |
| Paciente                 | id, nome, nascimento, unidade responsável, CPF opcional e protegido, dados de contato mínimos                                                                                  |
| Contexto de rastreamento | paciente, informação clínica estritamente necessária para elegibilidade, origem, autor, data; acesso restrito                                                                  |
| Protocolo                | id, nome, linha de cuidado, fonte oficial                                                                                                                                      |
| Versão de protocolo      | protocolo, versão, vigência, critérios estruturados, fonte, responsável pela validação, aprovação                                                                              |
| Acompanhamento           | paciente, unidade, versão de protocolo, profissional responsável, situação administrativa, próxima ação e data definida pela equipe                                            |
| Exame                    | paciente, acompanhamento, tipo, data de solicitação/realização, resumo do resultado com acesso restrito, indicador de avaliação registrado por profissional, autor             |
| Encaminhamento           | paciente, exame/necessidade de origem, data de identificação, comunicação ao paciente, destino, data de solicitação, estado, data de retorno/conclusão, motivo de encerramento |
| Evento de acompanhamento | vínculo ao acompanhamento/encaminhamento, tipo, data, autor, observação mínima; histórico de transições                                                                        |
| Retorno agendado         | paciente, acompanhamento, unidade, profissional, data/hora, situação                                                                                                           |
| Notificação              | origem, usuário destinatário autorizado, canal, mensagem mínima, agendada, enviada, lida, chave de idempotência                                                                |
| Auditoria                | ator, ação, entidade, id, data/hora, escopo, resultado, metadados permitidos; nunca copiar indiscriminadamente conteúdo clínico                                                |

Relações: Unidade 1:N Paciente; Usuário N:M Unidade via Vínculo; Paciente 1:N Acompanhamento/Exame/Encaminhamento; Protocolo 1:N Versão; Versão 1:N Acompanhamento; Encaminhamento 1:N Evento. Retorno agendado é uma entidade própria, não um campo único de paciente em produção.

Dados de sexo e anatomia relevante, quando necessários, devem atender à finalidade do protocolo. Não inferir elegibilidade apenas pelo nome, sexo cadastral ou idade. A forma final do registro precisa de validação clínica e de privacidade.

## Fluxos e contratos REST planejados

Base `/api/v1`; validação de entradas no servidor, paginação com limite, filtros explícitos de unidade/período, erros padronizados sem informações sensíveis.

| Módulo          | Rotas previstas                                   | Comportamento                                                |
| --------------- | ------------------------------------------------- | ------------------------------------------------------------ |
| Pacientes       | GET/POST /patients; GET/PATCH /patients/:id       | Cadastro mínimo, busca e atualização autorizada              |
| Exames          | GET/POST /patients/:id/exams                      | Registro por profissional; não diagnosticar automaticamente  |
| Acompanhamentos | GET /followups; POST /followups/:id/events        | Próxima ação, retorno e histórico                            |
| Encaminhamentos | GET/POST /referrals; POST /referrals/:id/events   | Comunicação, solicitação, retorno e encerramento             |
| Protocolos      | GET /protocols; POST /protocols/:id/versions      | Fontes oficiais, versionamento e aprovação antes de ativação |
| Indicadores     | GET /dashboard; GET /reports/units                | Agregações respeitando o mesmo escopo de acesso              |
| Avisos          | GET /notifications; PATCH /notifications/:id/read | Entrega apenas a destinatários autorizados                   |

Fluxo de encaminhamento: necessidade de avaliação registrada → comunicação documentada → solicitação → agendamento, quando conhecido → retorno registrado → conclusão com motivo. Transições precisam de autoria e data. Ausência de retorno é uma pendência administrativa, nunca confirmação de doença. Reabertura deve preservar o histórico.

## Definições dos indicadores da demonstração

- Referência fixa: **21/12/2026**. O filtro de período seleciona pacientes pela **última atualização**, até a referência. O estado é o atual do cenário, não uma reconstrução histórica.
- Pacientes acompanhados: total do recorte.
- Exames pendentes: pacientes nas situações “aguardando exame” ou “acompanhamento atrasado”. Atraso é um estado explicitamente semeado, sem aplicar intervalo clínico.
- Aguardando encaminhamento: pacientes com essa situação administrativa.
- Em dia: pacientes sem pendência registrada / total; recorte vazio resulta em 0%.
- Nesta fase, cada pessoa tem uma situação e uma linha principal de cuidado. Em produção, pessoas poderão ter vários acompanhamentos: distinguir contagem de pessoas de contagem de pendências, sem duplicar denominadores.
- Gráfico: eventos de exame dos pacientes do recorte ocorridos no período selecionado. Cada evento fictício tem uma marca de acompanhamento concluído. Não equivale a cobertura populacional nem mede desfechos clínicos.
- CSV: na visão geral e por unidade, exporta o recorte; em acompanhamentos, inclui a busca e a situação; em agenda, os retornos filtrados. Exportação é local. Não há telemetria implementada.

## Segurança e privacidade por etapa

O protótipo **não é adequado para dados reais**. Não possui autenticação, banco, auditoria de acesso ou garantia de conformidade com LGPD. A etapa de produção deverá incluir:

- Autenticação por biblioteca/provedor estabelecido, sessões seguras, cookies HttpOnly/Secure/SameSite e proteção CSRF quando aplicável.
- Autorização no servidor, por perfil, unidade, vínculo assistencial e finalidade. Pacientes acessam apenas seus próprios dados; ACS recebe o mínimo necessário; gestores veem agregados adequados ao escopo.
- Separação entre estado clínico e administrativo, validação e transações; auditoria de acesso e alteração com proteção contra edição comum.
- HTTPS, proteção dos dados armazenados conforme infraestrutura e bibliotecas estabelecidas, segredos fora do repositório, cópias de segurança e restauração verificada.
- Minimização de coleta, políticas de retenção, atendimento a direitos dos titulares, base legal e responsabilidades definidas com equipe jurídica/privacidade.
- Mensagens com conteúdo mínimo, canais aprovados, identidade do destinatário verificada, entrega idempotente e registro de falhas. Não enviar resultado clínico em notificação pública.
- Logs sem CPF, contato ou resultado completo. Exportações autorizadas e auditadas.

## Planejamento incremental e critérios de aceite

| Etapa       | Entrega                                    | Critério de aceite                                                                                                                              |
| ----------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–2 — atual | Estrutura, identidade e dashboard fictício | Build TypeScript; indicadores reconciliados; filtros, busca, histórico e navegação; desktop e celular                                           |
| 3           | Pacientes e API inicial                    | Cadastro e edição com validação, banco/migrations/seeds fictícios, paginação; acesso restrito ao ambiente de desenvolvimento até etapa 8        |
| 4           | Exames e protocolos                        | Registrar datas/resultados; protocolo versionado e aprovado; nenhuma regra universal inventada                                                  |
| 5           | Encaminhamentos                            | Fluxo com comunicação, solicitação, retorno e encerramento auditável                                                                            |
| 6           | Notificações                               | Regras administrativas, destinatário autorizado, fila, idempotência e registro de entrega                                                       |
| 7           | Gestão e relatórios                        | Período/unidade, denominadores definidos, tempo de espera e análise de ausência de retorno; reduzir exposição em grupos pequenos                |
| 8           | Autenticação e permissões                  | API protegida; testes de acesso cruzado entre unidades e titulares; trilha de auditoria                                                         |
| 9           | Validação integrada e área do paciente     | Jornadas profissionais e do paciente, acessibilidade, restauração, tratamento de erros e revisão clínica/privacidade antes de qualquer uso real |

A área do paciente terá linguagem simples, exames registrados, agenda, pendências e orientações aprovadas. Não será uma troca de perfil simulada com acesso indevido; dependerá da autenticação individual e dos contratos de autorização.

## Fontes oficiais a versionar na etapa clínica

Consultadas em 21/12/2026; registrar documento, versão, vigência e aprovação antes de transformar orientação em regra executável. Não foram implementados intervalos ou faixas de rastreamento nesta entrega.

- [INCA — detecção precoce do câncer de mama](https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/controle-do-cancer-de-mama/acoes/deteccao-precoce/)
- [INCA — detecção precoce do câncer do colo do útero](https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/controle-do-cancer-do-colo-do-utero/acoes/deteccao-precoce)
- [INCA — publicação da segunda parte das diretrizes do colo do útero, 2026](https://www.gov.br/inca/pt-br/assuntos/noticias/2026/lancada-segunda-parte-das-diretrizes-brasileiras-para-o-rastreamento-do-cancer-do-colo-do-utero)
- [Ministério da Saúde — rastreamento no SUS](https://www.gov.br/saude/pt-br/composicao/saes/atencao-ao-cancer/faq/faq/como-funciona-o-rastreamento-do)

O rastreamento colorretal depende da indicação e do protocolo oficialmente adotado; permanece apenas como rótulo de acompanhamento fictício nesta fase.
