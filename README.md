# VivaPrevenção

**Prevenção do câncer no SUS, para quem cuida da própria saúde e para a equipe da UBS.**

Projeto do 1º Hackathon Tech Girls, tema Saúde Pública.

- **Site no ar:** <https://vivaprevencao.vercel.app> (endereço curto que abre o site hospedado na HostGator)
- **Endereço na HostGator:** <https://anagabrielyguerrabas1797901130000.2280077.meusitehostgator.com.br/>

> Todos os pacientes e registros são fictícios. O VivaPrevenção informa e organiza: não faz diagnóstico e não substitui a avaliação de um profissional de saúde.

## O problema

No Brasil, muitos cânceres são descobertos tarde, quando o tratamento é mais difícil. Parte disso é falta de informação e de acompanhamento:

1. **A pessoa não sabe qual exame fazer nem quando.** Cada exame tem uma idade e um intervalo, e a informação fica espalhada.
2. **Sinais de alerta passam despercebidos**, ou a pessoa não sabe se aquilo merece uma consulta.
3. **Ela não sabe onde ser atendida**, nem qual hospital trata câncer pelo SUS na sua região.
4. **Na consulta, esquece o que ia contar**, e o relato chega incompleto.
5. **A equipe da UBS perde pacientes de vista:** exames atrasados, resultados que ninguém buscou, retornos que não aconteceram.

## A solução

Um site com os dois lados do cuidado: a pessoa se informa e registra o que sente, e a equipe da UBS vê quem precisa de atenção primeiro.

### Para a pessoa: Meu cuidado

- **Prevenção:** exames e vacinas indicados para a idade e o sexo, com o intervalo de cada um e o link da fonte oficial.
- **Tipos de câncer:** 25 tipos, com sinais, fatores de risco e como prevenir.
- **Onde ser atendido:** hospitais do SUS habilitados em oncologia mais próximos da cidade escolhida, com mapa e rota.
- **Diário de sintomas:** um calendário em que cada quadradinho é um dia e escurece conforme os sintomas anotados. Sintomas graves, ou muitos no mesmo dia, abrem um aviso com o mapa de onde buscar atendimento.
- **Resumo para a UBS:** junta sintomas e dúvidas em um texto pronto para levar à consulta, imprimir, compartilhar ou enviar para a equipe.

### Para a equipe da UBS: Cuidado em equipe

- **Visão geral:** cada célula do disco é uma pessoa, e a cor mostra a situação do acompanhamento.
- **Lista por urgência:** alta, média e baixa, com sintomas e exames de cada pessoa. A urgência só organiza a fila (sintoma relatado e pendência aberta), não é avaliação médica.
- **Histórico e relatos:** o que a pessoa contou, o diário dela e as próximas etapas.
- **Gestão:** novo paciente, agenda de retornos, encerramento com motivo, indicadores por unidade e exportação em CSV.

O botão **Leitura**, presente em todas as telas, aumenta o texto e o contraste e simplifica o visual.

## Por que é relevante para a saúde pública

O SUS já oferece exames que ajudam a descobrir o câncer cedo. Falta a ponte: a pessoa saber o que fazer e a UBS conseguir acompanhar quem precisa. O VivaPrevenção mostra como uma ferramenta simples, que abre no celular e não precisa de instalação, pode orientar a população e ajudar a equipe a não perder ninguém de vista.

## Tecnologias

- **React 19 + TypeScript + Vite 7**
- **CSS próprio**, responsivo, com ícones Lucide
- **WebGL** no fundo animado da entrada, que fica parado para quem prefere menos movimento
- **Vitest:** 50 testes, que cobrem as regras de prevenção, o diário, a lista da equipe e o resumo

O site é 100% estático: não usa servidor de aplicação, banco de dados nem login.

```text
apps/web/src/
├── features/     telas: entrada, paciente, equipe e relatos
├── components/   peças reutilizadas entre as telas
├── data/         regras de prevenção, hospitais, cidades e pacientes fictícios
└── styles/       estilos
```

## Como usar

### No site

1. Responda às quatro perguntas ou clique em **Entrar como visitante**.
2. Em **Meu cuidado**, toque em **Quais exames de prevenção são para você?** e escolha outras idades para comparar.
3. Em **Tipos de câncer**, marque um sinal e clique em **Salvar sintomas**. Depois, em **Resumo para a UBS**, clique em **Enviar para a equipe da UBS**.
4. Clique em **Sair**, entre em **Cuidado em equipe** e abra **Relatos dos pacientes** para ver o que você enviou.

### Rodar no computador

Requer Node.js 20.19+ ou 22.12+.

```sh
npm install
npm run dev     # abre em http://127.0.0.1:5173
npm test        # roda os testes
npm run build   # gera o site em apps/web/dist
```

## Fontes

As informações de saúde, os hospitais e as cidades vêm do INCA, do Ministério da Saúde e do IBGE, consultados em 21/12/2026. O mapa e a rota são do Google Maps. Os links estão em [docs/fontes-prevencao.md](docs/fontes-prevencao.md). O conteúdo não passou por revisão de um profissional de saúde.

## Privacidade

- O que a pessoa escreve fica só na aba do navegador e é apagado quando ela é fechada. As exceções são a cidade, usada na busca do Google Maps, e o resumo, se a própria pessoa decidir compartilhar.
- As áreas do paciente e da equipe são uma demonstração, sem controle de acesso. Por isso, esta versão não deve receber dados reais.
