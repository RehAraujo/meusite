import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ButtonLink } from '../components/ui/ButtonLink';
import { SectionHeading } from '../components/ui/SectionHeading';
import career from '../data/career-public.json';
import { careerMeta, careerPath } from '../data/careerMeta';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useRjReveal } from '../hooks/useRjReveal';
import './career-hub.css';

export default function CareerPage({ profile }) {
  const heading = useRef(null);
  const { key } = useLocation();
  useDocumentMeta(careerMeta(career, profile));

  useEffect(() => {
    if (key !== 'default') heading.current?.focus({ preventScroll: true });
  }, [key]);

  const perspective = profile?.id ?? 'trajetoria';
  const pdf = profile && `/documents/carreira/renata-araujo-${profile.id}.pdf`;

  return (
    <article className="career-hub">
      <header className="container career-hub__hero">
        <div className="career-hub__identity">
          {profile && (
            <Link className="career-hub__back" to={careerPath()}>
              ← Trajetória profissional
            </Link>
          )}
          <p className="eyebrow">{profile ? career.name : 'Trajetória profissional'}</p>
          <h1 ref={heading} tabIndex={-1}>
            <span key={perspective} className="rj-enter">
              {profile?.title ?? career.name}
            </span>
          </h1>
          <span className="rj-hero__rule" aria-hidden="true" />
        </div>
        <div key={perspective} className="career-hub__intro rj-enter" style={{ '--rj-d': 1 }}>
          {!profile && (
            <p className="career-hub__headline">{career.headline.split(' | ').join(' · ')}</p>
          )}
          <p>{profile?.summary ?? career.summary}</p>
          <div className="button-group">
            {pdf ? (
              <a className="button" href={pdf} download>
                Baixar currículo ATS (PDF)
              </a>
            ) : (
              <a className="button" href="#perspectivas">
                Explorar perspectivas
              </a>
            )}
            <ButtonLink to={career.linkedin} secondary>
              LinkedIn
            </ButtonLink>
          </div>
        </div>
      </header>

      <nav
        className="container career-hub__perspectives"
        id="perspectivas"
        aria-labelledby="perspectivas-titulo"
      >
        <h2 id="perspectivas-titulo">Perspectivas profissionais</h2>
        <ul>
          {career.profiles.map(({ id, title }) => (
            <li key={id}>
              <NavLink to={careerPath(id)} end>
                {title}
                <span aria-hidden="true">↗</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <CareerDetails key={perspective} profile={profile} />
    </article>
  );
}

function CareerDetails({ profile }) {
  const details = useRef(null);
  useRjReveal(details);
  const experience =
    profile?.experience ??
    Object.fromEntries(
      Object.entries(career.experience).map(([id, entry]) => [id, Object.keys(entry.highlights)]),
    );
  const skills = profile?.skills ?? career.skills;
  const cases = profile?.cases ?? Object.keys(career.cases);

  return (
    <div ref={details} className="career-hub__details">
      <section className="container career-hub__section" aria-label="Competências" data-rj-reveal>
        <SectionHeading title="Competências" align="stack" reveal={false} />
        <ul className="career-hub__skills">
          {skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </section>

      <section className="container career-hub__section" id="experiencia" data-rj-reveal>
        <SectionHeading title="Experiência profissional" align="stack" reveal={false} />
        <div className="career-hub__experience">
          {Object.entries(experience).map(([id, highlights]) => {
            const entry = career.experience[id];
            return (
              <article key={id}>
                <h3>{entry.title}</h3>
                <ul>
                  {highlights.map((highlight) => (
                    <li key={highlight}>{entry.highlights[highlight]}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className="career-hub__cases" id="cases">
        <div className="container career-hub__section" data-rj-reveal>
          <SectionHeading title="Cases profissionais" align="stack" reveal={false} />
          <div className="career-hub__case-grid">
            {cases.map((id) => {
              const project = career.cases[id];
              return (
                <article key={id}>
                  <p className="eyebrow">{project.category}</p>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  {project.url && (
                    <Link to={project.url}>
                      Ver case {project.title} <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container career-hub__section" id="formacao" data-rj-reveal>
        <SectionHeading title="Formação acadêmica" align="stack" reveal={false} />
        <ul>
          {career.education.map((entry) => (
            <li key={entry}>{entry}</li>
          ))}
        </ul>
      </section>

      <section className="career-hub__contact" id="contato-carreira">
        <div className="container" data-rj-reveal>
          <SectionHeading title="Contato profissional" align="stack" reveal={false} />
          <p>{career.location}</p>
          <ButtonLink to={career.linkedin}>Conversar pelo LinkedIn</ButtonLink>
        </div>
      </section>
    </div>
  );
}
