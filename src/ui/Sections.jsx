import config from '../portfolio.config.js';

/** The content of each section. Shared by the 3D panel and the plain 2D page. */

function ExternalLink({ href, children, variant = 'ghost' }) {
  if (!href) return null;
  return (
    <a className={`btn btn-${variant}`} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function Projects() {
  return (
    <ul className="project-list">
      {config.projects.map((p) => (
        <li key={p.title} className="project">
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          {p.tech?.length > 0 && (
            <ul className="chips" aria-label="Built with">
              {p.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          <div className="actions">
            <ExternalLink href={p.link} variant="primary">
              Live demo
            </ExternalLink>
            <ExternalLink href={p.repo}>Code</ExternalLink>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function About() {
  return (
    <>
      <p className="lead">{config.about}</p>
      <h3 className="subhead">Skills</h3>
      <ul className="chips">
        {config.skills.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </>
  );
}

export function Resume() {
  return (
    <>
      <ul className="timeline">
        {config.resume.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <div className="actions">
        <ExternalLink href={config.resume.url} variant="primary">
          Download resume (PDF)
        </ExternalLink>
      </div>
    </>
  );
}

export function Contact() {
  const { email, github, linkedin, x } = config.contact;
  const links = [
    email && { label: 'Email', value: email, href: `mailto:${email}` },
    github && { label: 'GitHub', value: github.replace(/^https?:\/\/(www\.)?/, ''), href: github },
    linkedin && { label: 'LinkedIn', value: linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: linkedin },
    x && { label: 'X', value: x.replace(/^https?:\/\/(www\.)?/, ''), href: x },
  ].filter(Boolean);
  return (
    <>
      <p className="lead">Have a project, a role or just a question? I would love to hear from you.</p>
      <ul className="contact-list">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} target={l.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
              <span className="contact-label">{l.label}</span>
              <span className="contact-value">{l.value}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export const SECTION_CONTENT = { projects: Projects, about: About, resume: Resume, contact: Contact };
