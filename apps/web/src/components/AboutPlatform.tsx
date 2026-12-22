import {
  BellRing,
  ChartColumn,
  ClipboardList,
  HeartPulse,
  Sparkles,
  Stethoscope,
} from 'lucide-react';

const features = [
  {
    icon: ClipboardList,
    title: 'Histórico organizado',
    text: 'Os exames preventivos de cada pessoa ficam reunidos em um só lugar, com datas e próximos passos.',
  },
  {
    icon: HeartPulse,
    title: 'Quem está atrasado',
    text: 'A plataforma mostra quem passou da data do exame recomendado, para a equipe agir antes.',
  },
  {
    icon: BellRing,
    title: 'Lembretes',
    text: 'Paciente e equipe recebem lembretes de exames, retornos e resultados que precisam de avaliação.',
  },
  {
    icon: Stethoscope,
    title: 'Resultados acompanhados',
    text: 'Quem teve um resultado alterado não se perde: a unidade acompanha até a avaliação acontecer.',
  },
  {
    icon: ChartColumn,
    title: 'Indicadores por região',
    text: 'Os números por unidade mostram onde a cobertura dos exames está baixa e onde é preciso reforçar.',
  },
];

export default function AboutPlatform({ audience }: { audience: 'patient' | 'team' }) {
  return (
    <div className="about-platform">
      <section className="about-why">
        <h2>Por que criamos o VivaPrevenção</h2>
        <p className="about-lead">
          No Brasil, muitos casos de câncer só são descobertos em estágio avançado, quando o
          tratamento é mais difícil e as chances de cura são menores.
        </p>
        <p>
          O SUS já oferece exames que encontram o câncer cedo, como o teste DNA-HPV para o colo do
          útero, a mamografia e o teste FIT para o intestino. Só esses três tipos somam cerca de 150
          mil casos novos por ano no país, pela estimativa do INCA para 2026 a 2028. O problema é
          que o exame atrasa, o retorno é esquecido e o resultado alterado fica sem acompanhamento.
        </p>
        <p>
          O VivaPrevenção nasceu para fechar essas lacunas:{' '}
          {audience === 'patient'
            ? 'ajudar você a saber quais exames fazer, lembrar das datas e saber onde ir.'
            : 'ajudar a equipe a ver quem precisa de um próximo passo e agir antes que seja tarde.'}
        </p>
      </section>

      <section className="about-audience">
        <article className={audience === 'patient' ? 'current' : ''}>
          <h3>Para quem cuida da própria saúde</h3>
          <ul>
            <li>Ver quais exames de prevenção fazer na sua idade</li>
            <li>Marcar lembretes no próprio calendário</li>
            <li>Conhecer os sinais de cada tipo de câncer</li>
            <li>Encontrar a UBS e os hospitais mais próximos</li>
          </ul>
        </article>
        <article className={audience === 'team' ? 'current' : ''}>
          <h3>Para a equipe de saúde</h3>
          <ul>
            <li>Lista de quem tem exame atrasado ou encaminhamento parado</li>
            <li>Agenda de retornos da unidade</li>
            <li>Histórico de exames e a história de cada paciente</li>
            <li>Indicadores de cobertura por unidade</li>
          </ul>
        </article>
      </section>

      <section>
        <h3>O que a plataforma faz</h3>
        <div className="about-features">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title}>
              <Icon size={24} aria-hidden="true" />
              <h4>{title}</h4>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-next">
        <Sparkles size={22} aria-hidden="true" />
        <div>
          <h3>Próximo passo</h3>
          <p>
            Usar inteligência artificial para ajudar profissionais a analisar exames e apontar
            prioridades, sempre com a validação de um médico.
          </p>
        </div>
      </section>

      <p className="muted">
        O VivaPrevenção não substitui a avaliação de um profissional de saúde. As orientações de
        exames seguem o INCA e o Ministério da Saúde.
      </p>
    </div>
  );
}
