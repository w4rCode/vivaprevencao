# VivaPrevenção

**Prevenção do câncer no SUS, para quem cuida da própria saúde e para a equipe da UBS.**

Projeto do 1º Hackathon Tech Girls, tema Saúde Pública.

- **Site no ar:** <https://vivaprevencao.vercel.app> (endereço curto que abre o site hospedado na HostGator)
- **Endereço na HostGator:** <https://anagabrielyguerrabas1797901130000.2280077.meusitehostgator.com.br/>
- **Dados:** todos os nomes, pacientes e registros são fictícios. O site não pede CPF, senha nem dado real.
- **Aviso:** o VivaPrevenção informa e organiza. Ele não faz diagnóstico e não substitui a avaliação de um profissional de saúde.

## O problema

No Brasil, muitos cânceres são descobertos tarde, quando o tratamento é mais difícil e as chances de cura são menores. Isso acontece por motivos simples de resolver:

1. **A pessoa não sabe qual exame fazer nem quando.** As idades da mamografia, do preventivo e do exame de intestino mudam, e a informação fica espalhada.
2. **Sinais de alerta passam despercebidos**, ou a pessoa não sabe se aquilo merece uma consulta.
3. **Ela não sabe onde ser atendida** fora da UBS, nem qual hospital trata câncer pelo SUS na sua região.
4. **Na consulta, ela esquece o que ia contar.** O relato chega incompleto ao profissional.
5. **A equipe da UBS perde pacientes de vista:** exames atrasados, resultados que ninguém buscou, retornos que não aconteceram.

## A solução

O VivaPrevenção junta os dois lados do cuidado numa página só, que abre em qualquer celular.

O Resumo para a UBS também possui diário de sintomas (início, frequência e mudanças, com editar/remover). O botão **Leitura** permite ampliar texto, aumentar contraste e simplificar a visualização. As ações de criação, edição e exclusão têm notificações. Consulte o [inventário de interações e verificação](docs/revisao-interacoes.md).

### Para a pessoa (Meu cuidado)

- **Quatro perguntas na entrada** (nome, idade e sexo, cidade e como vai usar) personalizam tudo o que vem depois e levam direto à área certa, da pessoa ou da equipe. Também dá para entrar como visitante.
- **Prevenção:** mostra os exames e as vacinas indicados para a idade e o sexo (mamografia, DNA-HPV, FIT, hepatite C, vacinas contra HPV e hepatite B), com o intervalo de cada um, segundo o INCA e o Ministério da Saúde. Cada regra tem o link da fonte.
- **Tipos de câncer:** 25 tipos, organizados por grupo, com sinais, fatores de risco e como prevenir. Quem marca um sinal vê na hora onde procurar atendimento.
- **Onde ser atendido:** busca entre as 5.571 cidades do IBGE e mostra os hospitais habilitados em oncologia no SUS mais próximos, com mapa e rota no Google Maps.
- **Resumo para a UBS:** os sinais marcados viram frases prontas ("Paciente relatou…"), junto com nome, idade e cidade. A pessoa completa, imprime ou envia por e-mail ou WhatsApp e leva para a consulta.
- **Exames e consultas:** exames, agenda, próximo passo e avisos na mesma página.
- **Orientações:** como organizar o cuidado e hábitos que protegem.
- **Diário de sintomas:** um calendário de 12 meses em que cada quadradinho é um dia, que escurece a cada sintoma anotado. Dá para anotar um ou vários de uma vez. Com 5 ou mais no mesmo dia, 3 fortes ou um sintoma grave (como sangramento ou falta de ar), o quadradinho fica preto e o site mostra no mapa onde buscar atendimento.
- **Enviar para a equipe:** o relato escrito no Resumo aparece na área da equipe, no mesmo navegador.

### Para a equipe da UBS (Cuidado em equipe)

- **Visão geral** com os pacientes por situação: em dia, aguardando exame, acompanhamento atrasado e encaminhamento pendente.
- **Prioridades:** quem está com exame ou retorno atrasado aparece primeiro.
- **Histórico de cada paciente:** como descobriu, sintomas, sessões de exames e situação atual.
- **Lista de pacientes:** três páginas com urgência alta, média e baixa (a busca encontra todos), com sintomas relatados, exames e urgência de cada pessoa. A urgência só organiza a fila (sintoma relatado + pendência aberta); não é avaliação médica.
- **Relatos dos pacientes:** o que cada pessoa contou para a UBS, com acesso ao perfil dela.
- **Diário de cada paciente:** o mesmo calendário no histórico e nos relatos, com o que aconteceu em cada dia (vômito, febre, dor) e o que mais se repetiu.
- **Concluir ou excluir:** encerra o acompanhamento com um motivo, e dá para voltar atrás em Encerrados.
- **Foto e perfil:** a pessoa e a equipe podem colocar ou trocar a foto e editar os próprios dados. A foto não sai do navegador.
- **Novo paciente:** cadastro com dados, unidade, exame, situação, próximo retorno e o que a pessoa sente.
- **Agenda, indicadores por unidade e avisos internos.** Filtros por unidade e período, busca e exportação em CSV.

## Por que é relevante para a saúde pública

Descobrir o câncer cedo é a forma mais barata e eficaz de salvar vidas, e o SUS já oferece os exames de rastreamento. O que falta é a ponte: a pessoa saber o que fazer e a UBS conseguir acompanhar quem precisa. O VivaPrevenção não substitui o sistema da unidade. Ele mostra como uma ferramenta simples, sem instalação e sem custo de servidor, pode orientar a população e ajudar a equipe a não perder ninguém de vista.

## Tecnologias

- **React 19 + TypeScript**, com **Vite 7** para o build
- **CSS próprio**, com a fonte Hanken Grotesk incluída no build e ícones Lucide
- **WebGL** para o fundo animado da entrada (respeita quem prefere menos movimento)
- **Vitest** para os testes (50 testes das regras de prevenção, da lista da equipe e do resumo)
- **Dados públicos** do INCA, do Ministério da Saúde e do IBGE, guardados em arquivos JSON dentro do projeto
- **Google Maps** incorporado para mapa e rota, sem chave de API
- **Site 100% estático:** não tem servidor, banco de dados nem login. Roda em hospedagem compartilhada como a HostGator

## Fontes

As regras de prevenção, os hospitais, as cidades e os tipos de câncer vêm de fontes oficiais, consultadas em 21/12/2026. A lista completa, com o link de cada uma, está em [docs/fontes-prevencao.md](docs/fontes-prevencao.md).

## Privacidade

- Nada do que a pessoa digita sai do navegador. O relato enviado para a equipe também fica salvo só nesta aba, para não se perder ao trocar de página, e é apagado quando ela é fechada.
- Os perfis Maria Silva (paciente) e Ana Silva (enfermeira) e todos os pacientes da equipe são fictícios.
- A separação entre a área do paciente e a da equipe é só de interface, não de segurança. Por isso esta versão nunca deve receber dados reais.

## Como experimentar

1. Responda as quatro perguntas ou clique em **Entrar como visitante**.
2. Em **Meu cuidado**, toque em **Quais exames de prevenção são para você?** para cair na sua idade. Toque em outra célula para ver os exames e vacinas de outra idade.
3. Em **Tipos de câncer**, marque um sinal e clique em **Salvar sintomas**. Depois, em **Resumo para a UBS**, clique em **Enviar para a equipe da UBS**.
4. Clique em **Sair** e entre em **Cuidado em equipe**. Toque numa célula do disco para abrir o histórico de um paciente, e abra **Relatos dos pacientes** para ver o que você enviou.

## Rodar no computador

Requer Node.js 20.19+ ou 22.12+.

```sh
npm install
npm run dev     # abre em http://127.0.0.1:5173
npm test        # roda os testes
npm run build   # gera o site em apps/web/dist
```

## Publicar na HostGator

Depois de `npm run build`, envie **o conteúdo** de `apps/web/dist/` (`index.html`, `favicon.svg` e a pasta `assets/`) para `public_html` ou para uma subpasta. O site usa caminhos relativos, então funciona em qualquer pasta, sem configuração no servidor. Não envie `node_modules` nem `src`.

## Próximos passos

Para uso real, o projeto precisaria de login, banco de dados protegido e integração com o prontuário da unidade (por exemplo, o e-SUS APS). O planejamento dessa versão está em [docs/arquitetura.md](docs/arquitetura.md). Não foi implementado nesta entrega.
