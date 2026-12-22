# Revisão de interações

A aplicação permanece estática. Registros e notificações desta demonstração ficam somente na aba do navegador (sessionStorage), sem API ou banco: sobrevivem à troca de página e à atualização, e são apagados ao fechar a aba.

## Diário e leitura

O diário fica dentro do Resumo para a UBS, sem aba nova. Um calendário de 12 meses mostra um quadradinho por dia, que escurece com a quantidade e a intensidade dos sintomas anotados. Com 5 ou mais no mesmo dia, 3 fortes ou um sintoma grave (sangramento, falta de ar, desmaio, convulsão, dor no peito) fica preto e abre um aviso com mapa de atendimento. É uma regra simples de orientação, não uma triagem clínica. Cada registro possui sintoma, dia, intensidade e relato, com início e frequência opcionais, editar e remover. Os pacientes fictícios com sintomas relatados também têm diário, visível para a equipe no histórico e em Relatos dos pacientes. Entra na impressão, nos textos compartilhados e no relato enviado à equipe da mesma sessão, sem diagnóstico.

O botão Leitura está disponível em todas as telas: texto de 100% a 150%, maior contraste e modo simplificado sem efeitos decorativos/movimentos, preservando os dados e ações. É possível restaurar o padrão. Preferências não são persistidas.

## Inventário

| Registro             | Editar                                           | Apagar                                      | Notificação                                                               |
| -------------------- | ------------------------------------------------ | ------------------------------------------- | ------------------------------------------------------------------------- |
| Perfil inicial       | Seus dados                                       | Excluir meus dados com confirmação          | Criação, edição e exclusão                                                |
| Paciente             | Histórico → Editar paciente                      | Excluir com motivo                          | Nome e ação; criação/edição também confirmadas dentro do histórico aberto |
| Encerramento         | Histórico em Encerrados → Editar encerramento    | Apagar encerramento e reabrir               | Ação e motivo                                                             |
| Relato enviado       | Resumo → atualizar envio; equipe → Editar relato | Excluir relato; equipe solicita confirmação | Criação, edição e exclusão                                                |
| Anotações/perguntas  | Campos editáveis                                 | Limpar anotações                            | Edição ao sair do campo; limpeza informada                                |
| Sinais selecionados  | Marcar/desmarcar e salvar                        | Desmarcar e salvar                          | Quantidade adicionada e removida                                          |
| Diário               | Editar registro                                  | Remover registro                            | Registro criado, editado ou apagado                                       |
| Lembrete do paciente | Agenda → Editar lembrete (título/data)           | Apagar lembrete                             | Título, ação e data quando aplicável                                      |

Excluir paciente retira das prioridades, agenda e indicadores e mantém em Encerrados para reabertura, como explicado no formulário. Excluir relato não apaga o paciente vinculado ou o rascunho do resumo. Exames/consultas previamente fornecidos pela unidade não são convertidos em lembretes editáveis do paciente.

## Históricos e apresentação

As células abrem históricos com contexto fictício coerente com os registros existentes, distinguindo sintomas relatados, ausência de relato e informação ainda não atualizada. As narrativas não criam diagnósticos ou novas regras clínicas.

Os diálogos compartilham alinhamento central de títulos, textos, campos e botões, com uma exceção solicitada: o Histórico de acompanhamento mantém o conteúdo alinhado à esquerda. Fechar permanece no canto. O botão Sair da equipe possui ícone, texto e o mesmo estilo arredondado da área do paciente.

## Verificação

- `npm run build` aprovado; `npm test` aprovado com 40 testes no estado final verificado.
- Navegador: criar/editar/apagar diário e notificações; diário enviado para a equipe; editar/apagar relato, com confirmação e notificações; criar/editar/excluir paciente fictício.
- Leitura em 115%, contraste e modo simplificado. Em 375 × 812, texto de 150% e controles sem rolagem horizontal. Restauração do padrão confirmada.
- Alinhamento central dos diálogos conferido e botão Sair com texto.
- Nenhuma impressão física ou mensagem externa foi enviada nos testes. Todos os exemplos de teste eram fictícios.
