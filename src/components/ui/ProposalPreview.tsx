import {
  calculateTierHours,
  calculateTierPrice,
  calculateTimelineDays,
} from "../../lib/calculations";
import { formatCurrency } from "../../lib/format";
import type { Client, Project } from "../../types/domain";

interface ProposalPreviewProps {
  project: Project;
  client?: Client | null;
}

export function ProposalPreview({ project, client }: ProposalPreviewProps) {
  const timelineDays = calculateTimelineDays(project.milestones);

  return (
    <div className="proposal-preview">
      <section className="proposal-preview__hero">
        <div>
          <p className="eyebrow">Client-ready proposal</p>
          <h2>{project.name}</h2>
          <p>
            Prepared for {client?.company ?? "the client"} to align on scope, pricing, and
            launch sequence without losing the narrative behind the work.
          </p>
        </div>
        <div className="proposal-preview__hero-meta">
          <span>Base rate {formatCurrency(project.baseRate, project.currency)}/hr</span>
          <span>{timelineDays} working days mapped</span>
        </div>
      </section>

      <section className="proposal-preview__challenge">
        <h3>The challenge</h3>
        <p>{project.brief}</p>
        <p>{project.discovery.summary}</p>
      </section>

      <section className="proposal-preview__columns">
        <div>
          <h3>What this engagement solves</h3>
          <ul>
            {project.discovery.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Audience and systems</h3>
          <ul>
            {[...project.discovery.audience, ...project.discovery.integrations].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="proposal-preview__tiers">
        {project.pricingTiers.map((tier) => (
          <article key={tier.id} className="proposal-tier" style={{ borderColor: tier.accent }}>
            <header>
              <span>{tier.name}</span>
              <strong>{formatCurrency(calculateTierPrice(project, tier), project.currency)}</strong>
            </header>
            <p>{tier.summary}</p>
            <div className="proposal-tier__meta">
              <span>{calculateTierHours(project, tier)} hours</span>
              <span>{tier.deliveryDays} day target</span>
            </div>
            <ul>
              {project.scopeModules
                .filter((module) => tier.includedModuleIds.includes(module.id))
                .map((module) => (
                  <li key={module.id}>{module.label}</li>
                ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="proposal-preview__timeline">
        <h3>Delivery rhythm</h3>
        <div className="timeline-list">
          {project.milestones.map((milestone) => (
            <article key={milestone.id}>
              <strong>{milestone.title}</strong>
              <span>{milestone.deliverable}</span>
              <small>{milestone.days} days</small>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
