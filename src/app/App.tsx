import { useEffect, useState, type FormEvent } from "react";
import {
  collaborationOptions,
  featuredProjects,
  navLinks,
  processPillars,
  services,
  skillGroups,
  statHighlights,
  timelineItems,
  typeLabels,
} from "../data/portfolio";
import { usePortfolioPreferences } from "../hooks/usePortfolioPreferences";
import type {
  CollaborationBrief,
  InquiryFormState,
  PortfolioPreferences,
  ProjectCategory,
  ProjectItem,
  ThemeMode,
} from "../types/portfolio";

const profilePhoto = "/f.jpg";
const cvFile = "/Yosef-Sewnet-CV.txt";
const contactEmail = "yosiyas007@gmail.com";

function SectionIntro({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="section-intro">
      <p>{eyebrow}</p>
      <h2>{title}</h2>
      <span>{body}</span>
    </div>
  );
}

function getRecommendedOffer(brief: CollaborationBrief) {
  if (brief.projectType === "saas" || brief.focus === "mvp") {
    return {
      name: "MVP Product Sprint",
      summary:
        "Best for founders or teams who need a sharp React interface, reusable components, and a local-first workflow before backend investment.",
    };
  }

  if (brief.projectType === "portfolio" || brief.focus === "brand") {
    return {
      name: "Personal Brand Refresh",
      summary:
        "Great for creators, freelancers, or students who need a standout portfolio, stronger storytelling, and better conversion into interviews or inquiries.",
    };
  }

  if (brief.timeline === "deep") {
    return {
      name: "Product Improvement Partner",
      summary:
        "A deeper engagement focused on UX refinement, architecture cleanup, component systems, and measurable product polish.",
    };
  }

  return {
    name: "Conversion Build Sprint",
    summary:
      "Ideal for service businesses that need a clean, high-trust frontend with stronger calls to action, speed, and responsive quality.",
  };
}

function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: ThemeMode;
  onToggle: () => void;
}) {
  return (
    <button type="button" className="theme-toggle" onClick={onToggle}>
      <span>{theme === "dark" ? "Dark" : "Light"}</span>
      <span className="theme-toggle__track">
        <span className="theme-toggle__thumb" />
      </span>
    </button>
  );
}

function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <article className="project-card">
      <div className="project-card__top">
        <span className="project-card__year">{project.year}</span>
        <span className="project-card__type">{typeLabels[project.category]}</span>
      </div>
      <h3>{project.name}</h3>
      <p>{project.summary}</p>
      <div className="project-card__meta">
        <strong>{project.outcome}</strong>
        <span>{project.stack}</span>
      </div>
      <ul>
        {project.highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

export function App() {
  const { preferences, updatePreferences } = usePortfolioPreferences();
  const [emailCopied, setEmailCopied] = useState(false);
  const [contactForm, setContactForm] = useState<InquiryFormState>({
    name: "",
    email: "",
    company: "",
    project: "",
  });

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.style.colorScheme = preferences.theme;
  }, [preferences.theme]);

  const visibleProjects =
    preferences.projectFilter === "all"
      ? featuredProjects
      : featuredProjects.filter((project) => project.category === preferences.projectFilter);

  const recommendation = getRecommendedOffer(preferences.collaborationBrief);
  const brief = preferences.collaborationBrief;

  const handleBriefUpdate = (
    key: keyof CollaborationBrief,
    value: CollaborationBrief[keyof CollaborationBrief],
  ) => {
    updatePreferences({
      collaborationBrief: {
        ...preferences.collaborationBrief,
        [key]: value,
      },
    });
  };

  const handleCopyEmail = async () => {
    try {
      if ("clipboard" in navigator) {
        await navigator.clipboard.writeText(contactEmail);
      }
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch (error) {
      console.error(error);
    }
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const body = [
      `Hi Yosef,`,
      ``,
      `My name is ${contactForm.name || "___"} from ${contactForm.company || "___"}.`,
      `You can reach me back at ${contactForm.email || "___"}.`,
      ``,
      `Project summary:`,
      `${contactForm.project || "I would like to discuss a project."}`,
      ``,
      `Suggested collaboration fit from your portfolio: ${recommendation.name}.`,
      `Selected project type: ${collaborationOptions.projectType[brief.projectType]}`,
      `Selected timeline: ${collaborationOptions.timeline[brief.timeline]}`,
      `Selected focus: ${collaborationOptions.focus[brief.focus]}`,
    ].join("\n");

    const query = new URLSearchParams({
      subject: "Hiring Yosef Sewnet",
      body,
    });

    window.location.href = `mailto:${contactEmail}?${query.toString()}`;
  };

  return (
    <div className="portfolio-shell">
      <div className="background-orb background-orb--one" />
      <div className="background-orb background-orb--two" />

      <header className="site-header">
        <a href="#home" className="brand">
          <span className="brand__mark">YS</span>
          <span>
            <strong>Yosef Sewnet</strong>
            <small>Software engineering student + freelance web developer</small>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="site-header__actions">
          <ThemeToggle
            theme={preferences.theme}
            onToggle={() =>
              updatePreferences({
                theme: preferences.theme === "dark" ? "light" : "dark",
              })
            }
          />
          <a className="button button--ghost" href={cvFile} download>
            Download CV
          </a>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero__copy">
            <span className="eyebrow">Available for freelance work and internships</span>
            <h1>
              I build sharp React interfaces that feel like real products, not classroom demos.
            </h1>
            <p className="hero__body">
              I’m <strong>Yosef Sewnet</strong>, a 3rd-year software engineering student and
              freelance web developer focused on modern frontend systems, clean UI, and local-first
              product experiences that still feel premium.
            </p>

            <div className="hero__actions">
              <a className="button" href="#contact">
                Hire me
              </a>
              <a className="button button--ghost" href="#work">
                View projects
              </a>
            </div>

            <div className="hero__chips">
              <span>React + TypeScript</span>
              <span>Product-minded UI</span>
              <span>Local-first app architecture</span>
              <span>Freelance-ready delivery</span>
            </div>
          </div>

          <div className="hero__visual">
            <div className="portrait-card">
              <img src={profilePhoto} alt="Yosef Sewnet portrait" />
              <div className="portrait-card__badge">
                <strong>Currently building</strong>
                <span>Unique portfolios, SaaS-like dashboards, and polished client experiences</span>
              </div>
            </div>

            <div className="stat-grid">
              {statHighlights.map((item) => (
                <article key={item.label} className="stat-tile">
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                  <small>{item.note}</small>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-grid" id="about">
          <div className="story-card">
            <SectionIntro
              eyebrow="About me"
              title="I combine student curiosity with freelance execution."
              body="I like projects that need both engineering structure and visual taste. My focus is building websites and web apps that communicate clearly, feel intentional, and give recruiters or clients confidence immediately."
            />
          </div>

          <div className="story-card story-card--accent">
            <h3>What makes my approach different</h3>
            <ul className="check-list">
              <li>I think in user flows, not just pages.</li>
              <li>I design with conversion and clarity in mind.</li>
              <li>I structure state and components for growth, not hacks.</li>
              <li>I can prototype SaaS-like behavior with `localStorage` before a backend exists.</li>
            </ul>
          </div>
        </section>

        <section className="content-section" id="services">
          <SectionIntro
            eyebrow="Services"
            title="What I can design and build"
            body="I help personal brands, startups, and service businesses move from vague ideas to polished frontend experiences."
          />

          <div className="card-grid card-grid--three">
            {services.map((service) => (
              <article key={service.title} className="info-card">
                <h3>{service.title}</h3>
                <p>{service.body}</p>
                <span>{service.stack}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section" id="workflow">
          <SectionIntro
            eyebrow="Product thinking"
            title="How I approach portfolio-level app work"
            body="This section directly reflects how I plan stronger projects: not as simple pages, but as products with flows, structure, and long-term thinking."
          />

          <div className="card-grid card-grid--five">
            {processPillars.map((pillar) => (
              <article key={pillar.title} className="pillar-card">
                <span>{pillar.index}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section" id="work">
          <div className="section-header-row">
            <SectionIntro
              eyebrow="Selected work"
              title="Projects that show product quality, not just code output"
              body="A mix of portfolio-ready concepts and freelance-style builds designed to demonstrate real frontend depth."
            />

            <div className="filter-group" aria-label="Project filter">
              {(["all", "product", "freelance", "frontend"] as ProjectCategory[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={
                    preferences.projectFilter === filter ? "filter-chip is-active" : "filter-chip"
                  }
                  onClick={() => updatePreferences({ projectFilter: filter })}
                >
                  {typeLabels[filter]}
                </button>
              ))}
            </div>
          </div>

          <div className="card-grid card-grid--projects">
            {visibleProjects.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </section>

        <section className="content-section" id="lab">
          <SectionIntro
            eyebrow="Interactive feature"
            title="Project fit desk"
            body="This portfolio remembers your preferred project type, focus, and pace using `localStorage`. It makes the site feel more like a product and less like a static resume."
          />

          <div className="brief-desk">
            <div className="brief-controls">
              <div className="option-block">
                <h3>Project type</h3>
                <div className="option-row">
                  {Object.entries(collaborationOptions.projectType).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={brief.projectType === value ? "option-chip is-active" : "option-chip"}
                      onClick={() =>
                        handleBriefUpdate("projectType", value as PortfolioPreferences["collaborationBrief"]["projectType"])
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-block">
                <h3>Timeline</h3>
                <div className="option-row">
                  {Object.entries(collaborationOptions.timeline).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={brief.timeline === value ? "option-chip is-active" : "option-chip"}
                      onClick={() =>
                        handleBriefUpdate("timeline", value as PortfolioPreferences["collaborationBrief"]["timeline"])
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-block">
                <h3>Main goal</h3>
                <div className="option-row">
                  {Object.entries(collaborationOptions.focus).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={brief.focus === value ? "option-chip is-active" : "option-chip"}
                      onClick={() =>
                        handleBriefUpdate("focus", value as PortfolioPreferences["collaborationBrief"]["focus"])
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="brief-result">
              <span className="eyebrow">Recommended fit</span>
              <h3>{recommendation.name}</h3>
              <p>{recommendation.summary}</p>
              <ul className="check-list">
                <li>Stored locally so your choices remain when you revisit.</li>
                <li>Useful for clients who want a quick picture of how I can help.</li>
                <li>Demonstrates structured state and product-minded frontend behavior.</li>
              </ul>
              <a className="button" href="#contact">
                Discuss this project
              </a>
            </div>
          </div>
        </section>

        <section className="content-section" id="skills">
          <div className="section-grid">
            <div className="story-card">
              <SectionIntro
                eyebrow="Toolkit"
                title="Frontend foundation with room to scale"
                body="I’m strongest on React-focused interfaces, but I also think about reusable architecture, state flow, component systems, and delivery quality."
              />
              <div className="skill-groups">
                {skillGroups.map((group) => (
                  <article key={group.title} className="skill-group">
                    <h3>{group.title}</h3>
                    <div className="skill-tags">
                      {group.items.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="story-card">
              <SectionIntro
                eyebrow="Timeline"
                title="Current journey"
                body="A simple snapshot of where I am and the kind of opportunities I’m targeting."
              />
              <div className="timeline">
                {timelineItems.map((item) => (
                  <article key={item.title} className="timeline-item">
                    <span>{item.period}</span>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="content-section" id="contact">
          <div className="contact-panel">
            <div className="contact-panel__copy">
              <SectionIntro
                eyebrow="Contact"
                title="Let’s build something that looks serious and works clearly"
                body="If you have a portfolio, landing page, SaaS-style frontend, or client-facing product idea, I’d love to hear about it."
              />

              <div className="contact-actions">
                <a className="button" href={`mailto:${contactEmail}?subject=Hiring%20Yosef%20Sewnet`}>
                  Send hire me proposal
                </a>
                <button type="button" className="button button--ghost" onClick={handleCopyEmail}>
                  {emailCopied ? "Email copied" : "Copy email"}
                </button>
              </div>

              <div className="contact-meta">
                <span>{contactEmail}</span>
                <span>Open to freelance work, internships, and frontend collaboration</span>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleContactSubmit}>
              <label>
                Your name
                <input
                  value={contactForm.name}
                  onChange={(event) =>
                    setContactForm((current) => ({ ...current, name: event.target.value }))
                  }
                  placeholder="Enter your name"
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(event) =>
                    setContactForm((current) => ({ ...current, email: event.target.value }))
                  }
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Company or team
                <input
                  value={contactForm.company}
                  onChange={(event) =>
                    setContactForm((current) => ({ ...current, company: event.target.value }))
                  }
                  placeholder="Startup, agency, personal brand..."
                />
              </label>
              <label>
                Project summary
                <textarea
                  rows={5}
                  value={contactForm.project}
                  onChange={(event) =>
                    setContactForm((current) => ({ ...current, project: event.target.value }))
                  }
                  placeholder="Tell me what you want to build, improve, or redesign."
                />
              </label>
              <button type="submit" className="button">
                Open email draft
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>Built by Yosef Sewnet with React, TypeScript, and persistent local-first state.</p>
        <a href={cvFile} download>
          Download CV
        </a>
      </footer>
    </div>
  );
}
