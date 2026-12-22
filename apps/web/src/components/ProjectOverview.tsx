import { ArrowUpRight, Github, HeartHandshake, Linkedin, Ribbon, Users } from 'lucide-react';
import '../styles/platform-info.css';

export const projectLinks = {
  linkedin: 'https://www.linkedin.com/in/ana-gabriely/',
  github: 'https://github.com/w4rCode',
  hackathon: 'https://www.instagram.com/bytechgirls_/',
};

export default function ProjectOverview({
  audience,
}: {
  audience: 'patient' | 'team' | 'overview';
}) {
  return (
    <div className="about-platform">
      <section className="about-why">
        <p className="about-project-tag">
          <Ribbon size={18} aria-hidden="true" />
          <span>
            Projeto para o{' '}
            <a href={projectLinks.hackathon} target="_blank" rel="noopener noreferrer">
              Hackathon Tech Girls<span className="sr-only"> (Instagram, abre em outra aba)</span>
            </a>
          </span>
        </p>
        <h2>Prevenir é um cuidado que fazemos juntos.</h2>
        <p className="about-lead">
          O VivaPrevenção aproxima quem cuida da própria saúde de quem acompanha o cuidado na UBS.
        </p>
        <p>
          A ideia é ajudar a organizar a prevenção do câncer e a continuidade do acompanhamento:
          reunir informações, tornar os próximos passos mais claros e evitar que exames, retornos ou
          encaminhamentos fiquem pelo caminho.
        </p>
      </section>
      <section aria-labelledby="about-two-areas">
        <h3 id="about-two-areas">Uma plataforma, dois lados do cuidado</h3>
        <div className="about-audience">
          <article className={audience === 'patient' ? 'current' : ''}>
            <HeartHandshake size={28} aria-hidden="true" />
            <h3>Meu cuidado · paciente</h3>
            <p>
              Uma área para entender o caminho da prevenção e se preparar para conversar com a
              equipe.
            </p>
            <ul>
              <li>Consultar informações de prevenção e onde buscar atendimento.</li>
              <li>Organizar exames, retornos e lembretes.</li>
              <li>Registrar sintomas, quando começaram e mudanças percebidas no diário.</li>
              <li>Preparar o resumo para levar à UBS, imprimir ou compartilhar.</li>
            </ul>
          </article>
          <article className={audience === 'team' ? 'current' : ''}>
            <Users size={28} aria-hidden="true" />
            <h3>Cuidado em equipe · profissionais</h3>
            <p>
              Uma área para enfermagem e outros profissionais visualizarem quem precisa de
              acompanhamento.
            </p>
            <ul>
              <li>Consultar e organizar os registros dos pacientes.</li>
              <li>Ver pendências de exames, retornos e encaminhamentos.</li>
              <li>Ler os relatos preparados pelas pessoas antes da consulta.</li>
              <li>Acompanhar a agenda e os indicadores por unidade.</li>
            </ul>
          </article>
        </div>
      </section>
      <section className="about-connection">
        <h3>Proposta</h3>
        <p>
          A pessoa organiza o que quer contar; a equipe ganha contexto para ouvir, orientar e
          acompanhar. O objetivo é apoiar a continuidade do cuidado e a organização da atenção à
          saúde.
        </p>
      </section>
      <section className="about-credits">
        <p>
          Projeto desenvolvido por <strong>Ana Gabriely</strong> para o{' '}
          <strong>Hackathon Tech Girls</strong>, com foco em saúde pública e tecnologia a serviço do
          cuidado.
        </p>
        <div className="about-social-links">
          <a href={projectLinks.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin size={19} aria-hidden="true" />
            <span>LinkedIn · Ana Gabriely</span>
            <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only">(abre em outra aba)</span>
          </a>
          <a href={projectLinks.github} target="_blank" rel="noopener noreferrer">
            <Github size={19} aria-hidden="true" />
            <span>GitHub · w4rCode</span>
            <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only">(abre em outra aba)</span>
          </a>
        </div>
      </section>
      <section className="about-notice" aria-labelledby="about-notice-title">
        <h3 id="about-notice-title">Aviso importante</h3>
        <p>
          O VivaPrevenção é <strong>apenas um projeto</strong> e todos os dados são{' '}
          <strong>fictícios</strong>. Ele não faz diagnósticos e{' '}
          <strong>não substitui apoio médico</strong>.
        </p>
        <p>
          <strong>Se você precisa de ajuda, procure um médico</strong> ou a UBS mais próxima. Em
          emergência, ligue <a href="tel:192">192 (SAMU)</a>.
        </p>
      </section>
    </div>
  );
}
