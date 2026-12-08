import { useLayoutEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom';
import { ButtonLink } from '../components/ui/ButtonLink';
import { SectionHeading } from '../components/ui/SectionHeading';
import career from '../data/career-public.json';
import { careerMeta, careerPath } from '../data/careerMeta';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useRjReveal } from '../hooks/useRjReveal';
import { keepsCareerContext } from '../routes/careerNavigation';
import { createWhatsAppUrl } from '../utils/whatsapp';
import './career-hub.css';

const careerWhatsApp = createWhatsAppUrl(
  'Olá, Renata! Conheci sua página Carreira e gostaria de conversar sobre uma oportunidade profissional.',
);

const skillBrands = {
  'Sistemas de gestão no Notion': 'notion',
  'React e JavaScript': 'react',
  'Figma na direção visual do site': 'figma',
  'Git, GitHub Actions e Cloudflare': 'github',
};

const educationBrands = {
  'Universidade Católica de Brasília': 'ucb',
  'Centro Universitário UDF': 'udf',
};

function CareerBrand({ name }) {
  return (
    <img
      className={`career-hub__brand career-hub__brand--${name}`}
      src={`/assets/career/${name}.svg`}
      width="16"
      height="16"
      alt=""
    />
  );
}

export default function CareerPage({ profile }) {
  const heading = useRef(null);
  const navigation = useRef(null);
  const previousLocation = useRef(null);
  const selectorTop = useRef(null);
  const location = useLocation();
  const navigationType = useNavigationType();
  useDocumentMeta(careerMeta(career, profile));

  useLayoutEffect(() => {
    const previous = previousLocation.current;
    previousLocation.current = location;
    const top = selectorTop.current;
    selectorTop.current = null;

    if (!keepsCareerContext(previous, location, navigationType)) {
      if (location.key !== 'default' && navigationType !== 'POP') {
        heading.current?.focus({ preventScroll: true });
      }
      return;
    }

    // Compensa a altura diferente do cabeçalho sem mover o seletor durante a troca.
    if (top !== null && navigationType !== 'POP') {
      const delta = navigation.current.getBoundingClientRect().top - top;
      if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
    }

    // O navegador restaura a posição de cada entrada ao voltar ou avançar.
    const active = navigation.current.querySelector('[aria-current="page"]');
    if (active) {
      const { top: activeTop, bottom } = active.getBoundingClientRect();
      if (activeTop >= 0 && bottom <= window.innerHeight) active.focus({ preventScroll: true });
    }
  }, [location, navigationType]);

  function rememberSelectorPosition(event) {
    if (
      event.button === 0 &&
      !event.metaKey &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.shiftKey
    ) {
      selectorTop.current = navigation.current.getBoundingClientRect().top;
    }
  }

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
            <span className="rj-enter">{profile?.title ?? career.name}</span>
          </h1>
          <span className="rj-hero__rule" aria-hidden="true" />
        </div>
        <div className="career-hub__intro rj-enter" style={{ '--rj-d': 1 }}>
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
            <ButtonLink to={career.linkedin} secondary className="career-hub__linkedin">
              <CareerBrand name="linkedin" /> LinkedIn
            </ButtonLink>
          </div>
        </div>
      </header>

      <nav
        ref={navigation}
        className="container career-hub__perspectives"
        id="perspectivas"
        aria-labelledby="perspectivas-titulo"
      >
        <h2 id="perspectivas-titulo">Perspectivas profissionais</h2>
        <ul>
          {career.profiles.map(({ id, title }) => (
            <li key={id}>
              <NavLink
                to={careerPath(id)}
                state={{ careerPerspective: true }}
                onClick={rememberSelectorPosition}
                end
              >
                {title}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <CareerDetails profile={profile} />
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
  const knowledge = profile?.knowledge ?? career.knowledge;
  const training = profile?.training ?? Object.keys(career.training.courses);
  const cases = profile?.cases ?? Object.keys(career.cases);

  return (
    <div ref={details} className="career-hub__details">
      <section
        className="container career-hub__section career-hub__competencies"
        aria-label="Competências"
        data-rj-reveal
      >
        <SectionHeading title="Competências" align="stack" reveal={false} />
        <h3>Aplicação prática</h3>
        <ul className="career-hub__skills">
          {skills.map((skill) => (
            <li key={skill}>
              {skillBrands[skill] && <CareerBrand name={skillBrands[skill]} />}
              {skill}
            </li>
          ))}
        </ul>
        {Object.entries(knowledge).map(([category, topics]) => (
          <div key={category}>
            <h3>{career.knowledgeLabels[category]}</h3>
            <ul className="career-hub__skills">
              {topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="container career-hub__section" id="experiencia" data-rj-reveal>
        <SectionHeading title="Experiência profissional" align="stack" reveal={false} />
        <div className="career-hub__experience">
          {Object.entries(experience).map(([id, highlights]) => {
            const entry = career.experience[id];
            return (
              <article key={id}>
                <h3>{entry.webTitle ?? entry.title}</h3>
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
                  {project.tools && (
                    <ul className="career-hub__case-tools">
                      {project.tools.map(({ brand, label }) => (
                        <li key={brand}>
                          <CareerBrand name={brand} /> {label}
                        </li>
                      ))}
                    </ul>
                  )}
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
        <ul className="career-hub__education">
          {career.education.map((entry) => {
            const institution = Object.keys(educationBrands).find((name) => entry.includes(name));
            return (
              <li key={entry}>
                {institution && (
                  <img
                    src={`/assets/career/${educationBrands[institution]}.png`}
                    width="84"
                    height="32"
                    alt=""
                  />
                )}
                <span>{entry}</span>
              </li>
            );
          })}
        </ul>
        <p className="career-hub__education-note">Diplomas disponíveis mediante solicitação.</p>
      </section>

      <section className="container career-hub__section" id="formacao-complementar" data-rj-reveal>
        <SectionHeading
          title="Formação complementar e certificações"
          align="stack"
          reveal={false}
        />
        <p>
          <img src="/assets/career/alura.svg" width="53" height="16" alt="" />{' '}
          <a href={career.training.credential} target="_blank" rel="noopener noreferrer">
            Validar certificado Alura
          </a>
        </p>
        <ul>
          {training.map((course) => (
            <li key={course}>{career.training.courses[course]}</li>
          ))}
        </ul>
      </section>

      <section className="career-hub__contact" id="contato-carreira">
        <div className="container" data-rj-reveal>
          <SectionHeading title="Contato profissional" align="stack" reveal={false} />
          <p>{career.location}</p>
          <div className="button-group">
            <ButtonLink to={career.linkedin}>
              <CareerBrand name="linkedin" /> Conversar pelo LinkedIn
            </ButtonLink>
            <ButtonLink to={careerWhatsApp} secondary>
              <CareerBrand name="whatsapp" /> Conversar pelo WhatsApp
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
