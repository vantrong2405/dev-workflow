import { ArrowRight, Check, Clock, icons } from 'lucide-react';
import { Img } from './pic.jsx';

function Action({ label, href }) {
  return <a className="care-action" href={`${href}.html`}>{label}<ArrowRight aria-hidden="true" /></a>;
}

function Section({ title, description, action, children }) {
  return <section className="care-section">
    <div className="care-section-head">
      <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      {action && <Action {...action} />}
    </div>
    {children}
  </section>;
}

function Specialties({ items, ...heading }) {
  return <Section {...heading}>
    <div className="care-grid">
      {items.map(({ icon, title, description, href }) => {
        const Icon = icons[icon];
        return <a key={title} className="care-specialty" href={`${href}.html`}>
          <span className="care-icon"><Icon aria-hidden="true" /></span>
          <h3>{title}</h3><p>{description}</p><ArrowRight className="care-arrow" aria-hidden="true" />
        </a>;
      })}
    </div>
  </Section>;
}

function Team({ items, ...heading }) {
  return <Section {...heading}>
    <div className="care-grid">
      {items.map(({ name, specialty, schedule, image, href }) => (
        <a key={name} href={`${href}.html`} className="care-profile">
          <Img image={image} />
          <div><p>{specialty}</p><h3>{name}</h3><small><Clock aria-hidden="true" />{schedule}</small></div>
          <ArrowRight className="care-arrow" aria-hidden="true" />
        </a>
      ))}
    </div>
  </Section>;
}

function Appointments({ items, ...heading }) {
  return <Section {...heading}>
    <ul className="care-appointments">
      {items.map(({ date, day, time, title, detail, status, action }) => <li key={`${date}-${time}-${title}`}>
        <span className="care-date"><small>{day}</small><strong>{date}</strong></span>
        <div><h3>{title}</h3><p>{detail}</p></div>
        <span className="care-time"><Clock aria-hidden="true" />{time}</span>
        <span className="care-status">{status}</span>
        {action && <Action {...action} />}
      </li>)}
    </ul>
  </Section>;
}

function Schedule({ items, ...heading }) {
  return <Section {...heading}>
    <ul className="fitness-schedule">
      {items.map(({ time, duration, title, discipline, coach, availability, href }) => (
        <li key={`${time}-${title}`}><a href={`${href}.html`}>
          <span className="fitness-time"><strong>{time}</strong><small>{duration}</small></span>
          <span className="fitness-class"><small>{discipline}</small><strong>{title}</strong><span>{coach}</span></span>
          <span className="fitness-open">{availability}</span>
          <ArrowRight aria-hidden="true" />
        </a></li>
      ))}
    </ul>
  </Section>;
}

function Passes({ items, ...heading }) {
  return <Section {...heading}>
    <div className="fitness-passes">
      {items.map(({ name, price, interval, features, featured, action }) => <article key={name} data-featured={featured || undefined}>
        <h3>{name}</h3><p className="fitness-price"><strong>{price}</strong><span>{interval}</span></p>
        <ul>{features.map(feature => <li key={feature}><Check aria-hidden="true" /><span>{feature}</span></li>)}</ul>
        <Action {...action} />
      </article>)}
    </div>
  </Section>;
}

function Notice({ title, description, icon, action }) {
  const Icon = icons[icon];
  return <section className="care-notice">
    <span className="care-icon"><Icon aria-hidden="true" /></span>
    <h2>{title}</h2><p>{description}</p><Action {...action} />
  </section>;
}

export const careRenderers = {
  'care-specialties': Specialties,
  'care-team': Team,
  'care-appointments': Appointments,
  'fitness-schedule': Schedule,
  'fitness-passes': Passes,
  'care-notice': Notice,
};
