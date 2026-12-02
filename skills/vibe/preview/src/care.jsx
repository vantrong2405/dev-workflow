import { ArrowRight, Check, Clock, MapPin, icons } from 'lucide-react';
import { FxBackdrop } from './fx.jsx';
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
      {items.map(({ icon, image, meta, title, description, href }) => {
        const Icon = icons[icon];
        if (image) {
          return <a key={title} className="care-specialty" data-photo href={`${href}.html`}>
            <Img image={image} />
            <div>{meta && <small>{meta}</small>}<h3>{title}</h3><p>{description}</p></div>
            <ArrowRight className="care-arrow" aria-hidden="true" />
          </a>;
        }
        return <a key={title} className="care-specialty" href={`${href}.html`}>
          {Icon && <span className="care-icon"><Icon aria-hidden="true" /></span>}
          <h3>{title}</h3><p>{description}</p><ArrowRight className="care-arrow" aria-hidden="true" />
        </a>;
      })}
    </div>
  </Section>;
}

function Team({ items, layout, ...heading }) {
  return <Section {...heading}>
    <div className="care-grid care-team" data-layout={layout}>
      {items.map(({ name, specialty, schedule, image, href, degree, bio }) => (
        <a key={name} href={`${href}.html`} className="care-profile">
          <Img image={image} />
          <div>
            <p>{specialty}</p><h3>{name}</h3>
            {degree && <em>{degree}</em>}
            {bio && <span className="care-bio">{bio}</span>}
            <small><Clock aria-hidden="true" />{schedule}</small>
          </div>
          <ArrowRight className="care-arrow" aria-hidden="true" />
        </a>
      ))}
    </div>
  </Section>;
}

// ---------- cx-: clinic ----------
function FrontDesk({ title, description, image, primary, secondary, effect, bookingTitle, bookingDescription, appointments }) {
  return <section className="cx-front-desk">
    <div className="cx-cover">
      <Img image={image} alt="" loading="eager" />
      <header className="cx-cover-copy">
        <h1>{title}</h1><p>{description}</p>
        <div className="cx-cover-actions">
          <a className="care-action" data-primary="" href={`${primary.href}.html`}>{primary.label}<ArrowRight aria-hidden="true" /></a>
          <Action {...secondary} />
        </div>
      </header>
    </div>
    {effect ? <div className="cx-front-booking">
      <div className="cx-front-calendar"><FxBackdrop {...effect} className="cx-front-fx" /></div>
      <div><h2>{bookingTitle}</h2><SpecialtyLinks appointments={appointments} /></div>
    </div> : <div className="cx-front-booking cx-service-directory">
      <header><h2>{bookingTitle}</h2>{bookingDescription && <p>{bookingDescription}</p>}</header>
      <SpecialtyLinks appointments={appointments} />
    </div>}
  </section>;
}

function SpecialtyLinks({ appointments }) {
  return <ul>{appointments.map(({ label, detail, description, href }) => <li key={href}>
    <a href={`${href}.html`}>
      <span><strong>{label}</strong>{description && <span>{description}</span>}<small>{detail}</small></span>
      <ArrowRight aria-hidden="true" />
    </a>
  </li>)}</ul>;
}
function Prices({ eyebrow, title, description, action, note, groups }) {
  return <section className="cx-prices">
    <div className="cx-prices-copy">
      {eyebrow && <p className="cx-kicker">{eyebrow}</p>}
      <h2>{title}</h2>{description && <p>{description}</p>}
      {action && <Action {...action} />}
    </div>
    <div className="cx-prices-table">
      {groups.map(({ label, rows }) => <table key={label}>
        <caption>{label}</caption>
        <tbody>{rows.map(({ service, detail, duration, price }) => <tr key={service}>
          <th scope="row"><b>{service}</b>{detail && <small>{detail}</small>}</th>
          <td>{duration}</td><td>{price}</td>
        </tr>)}</tbody>
      </table>)}
      {note && <p className="cx-note">{note}</p>}
    </div>
  </section>;
}

function VisitGuide({ title, duration, image, caption, items }) {
  return <section className="cx-visit-guide">
    <div className="cx-visit-guide-copy">
      <header>
        <h2>{title}</h2>
        <p className="cx-visit-duration"><Clock aria-hidden="true" />{duration}</p>
      </header>
      <ol className="cx-visit-steps" role="list">
        {items.map(item => <li key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </li>)}
      </ol>
    </div>
    <figure>
      <Img image={image} alt="" />
      <figcaption>{caption}</figcaption>
    </figure>
  </section>;
}

function PatientStories({ title, items }) {
  return <section className="cx-patient-stories">
    <h2>{title}</h2>
    <div className="cx-patient-quotes">
      {items.map(({ quote, name, role, rating }) => <figure key={name}>
        <blockquote>{quote}</blockquote>
        <figcaption>
          <span><strong>{name}</strong><small>{role}</small></span>
          <span className="cx-patient-rating" role="img" aria-label={`Đánh giá ${rating} trên 5`}><b>{rating}</b><span>/ 5</span></span>
        </figcaption>
      </figure>)}
    </div>
  </section>;
}

function Doctor({ image, name, degree, specialty, bio, facts, quote }) {
  return <section className="cx-doctor">
    <Img image={image} />
    <div>
      <p className="cx-kicker">{specialty}</p>
      <h2>{name}</h2><em>{degree}</em>
      <p>{bio}</p>
      <dl>{facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {quote && <blockquote>{quote}</blockquote>}
    </div>
  </section>;
}

function Slots({ title, description, days, groups, note, action }) {
  return <section className="cx-slots">
    <header><h2>{title}</h2>{description && <p>{description}</p>}</header>
    <ol className="cx-days">{days.map(({ day, date, open, current }) => <li key={date} data-on={current || undefined}><small>{day}</small><b>{date}</b>{open && <span>{open}</span>}</li>)}</ol>
    {groups.map(({ label, times }) => <div key={label} className="cx-times">
      <h3>{label}</h3>
      <div>{times.map(({ time, state, href }) => (href
        ? <a key={time} href={`${href}.html`} data-state={state}>{time}</a>
        : <span key={time} data-state={state}>{time}</span>))}</div>
    </div>)}
    {(note || action) && <footer>{note && <p>{note}</p>}{action && <Action {...action} />}</footer>}
  </section>;
}

function Booking({ status, code, title, doctor, image, rows, notesTitle, notes = [], actions = [] }) {
  return <section className="cx-booking">
    <header>
      <span className="cx-booking-status"><Check aria-hidden="true" />{status}</span>
      <small>Mã lịch hẹn <b>{code}</b></small>
    </header>
    <div className="cx-booking-who"><Img image={image} /><div><h2>{title}</h2><p>{doctor}</p></div></div>
    <dl>{rows.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {notes.length > 0 && <div className="cx-booking-notes">{notesTitle && <h3>{notesTitle}</h3>}<ul>{notes.map(item => <li key={item}>{item}</li>)}</ul></div>}
    {actions.length > 0 && <footer>{actions.map(item => <Action key={item.label} {...item} />)}</footer>}
  </section>;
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

function Schedule({ items, days, active = 0, ...heading }) {
  return <Section {...heading}>
    {days && <ol className="fitness-days">{days.map((day, index) => <li key={day} aria-current={index === active ? 'date' : undefined}>{day}</li>)}</ol>}
    <ul className="fitness-schedule">
      {items.map(({ time, duration, title, discipline, coach, availability, image, href, room }) => {
        const body = <>
          <span className="fitness-time"><strong>{time}</strong><small>{duration}</small></span>
          <span className="fitness-class"><small>{discipline}</small><strong>{title}</strong><span>{coach}{room && ` · ${room}`}</span></span>
          {image ? <Img image={image} className="fitness-coach" /> : <span />}
          <span className="fitness-open">{availability}</span>
          {href ? <ArrowRight aria-hidden="true" /> : <span />}
        </>;
        return <li key={`${time}-${title}`} data-full={href ? undefined : ''}>{href ? <a href={`${href}.html`}>{body}</a> : <div>{body}</div>}</li>;
      })}
    </ul>
  </Section>;
}

function ClassPage({ image, discipline, title, description, facts, coach, status, note, primary, secondary }) {
  return <section className="fitness-classpage" data-status={status ? '' : undefined}>
    <Img image={image} className="fitness-class-photo" loading="eager" />
    <div className="fitness-class-copy">
      {status ? <p className="fitness-status"><Check aria-hidden="true" />{status}</p> : <p className="fitness-kicker">{discipline}</p>}
      <h1>{title}</h1>
      <p className="fitness-lead">{description}</p>
      <dl className="fitness-facts">{facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="fitness-coachcard">
        <Img image={coach.image} />
        <div><small>{coach.role}</small><strong>{coach.name}</strong><p>{coach.bio}</p></div>
      </div>
      <div className="fitness-actions">
        <a className="care-action" data-primary="" href={`${primary.href}.html`}>{primary.label}<ArrowRight aria-hidden="true" /></a>
        {secondary && <Action {...secondary} />}
      </div>
      {note && <p className="fitness-note">{note}</p>}
    </div>
  </section>;
}

function Coaches({ items, ...heading }) {
  return <Section {...heading}>
    <div className="fitness-coaches">
      {items.map(({ name, role, image, bio, classes, href }) => {
        const Tag = href ? 'a' : 'article';
        return <Tag key={name} className="fitness-coach-card" href={href ? `${href}.html` : undefined}>
          <Img image={image} />
          <div><small>{role}</small><h3>{name}</h3><p>{bio}</p><span>{classes}</span></div>
        </Tag>;
      })}
    </div>
  </Section>;
}

function Gallery({ items, ...heading }) {
  return <Section {...heading}>
    <div className="fitness-gallery" data-count={items.length}>
      {items.map(({ image, caption }) => <figure key={image}><Img image={image} alt={caption} /><figcaption>{caption}</figcaption></figure>)}
    </div>
  </Section>;
}

function Visit({ map, address, hours, contacts = [], note, ...heading }) {
  return <Section {...heading}>
    <div className="fitness-visit">
      <figure><Img image={map} alt={`Bản đồ: ${address}`} /><MapPin className="fitness-pin" aria-hidden="true" /><figcaption>© OpenStreetMap contributors</figcaption></figure>
      <div>
        <p className="fitness-address"><MapPin aria-hidden="true" />{address}</p>
        <table className="fitness-hours"><caption>Giờ mở cửa</caption><tbody>
          {hours.map(({ day, time }) => <tr key={day}><th scope="row">{day}</th><td>{time}</td></tr>)}
        </tbody></table>
        {contacts.length > 0 && <dl className="fitness-contacts">{contacts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        {note && <p className="fitness-note">{note}</p>}
      </div>
    </div>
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
  'cx-front-desk': FrontDesk,
  'cx-visit-guide': VisitGuide,
  'cx-patient-stories': PatientStories,
  'care-specialties': Specialties,
  'care-team': Team,
  'cx-prices': Prices,
  'cx-doctor': Doctor,
  'cx-slots': Slots,
  'cx-booking': Booking,
  'care-appointments': Appointments,
  'fitness-schedule': Schedule,
  'fitness-passes': Passes,
  'fitness-class': ClassPage,
  'fitness-coaches': Coaches,
  'fitness-gallery': Gallery,
  'fitness-visit': Visit,
  'care-notice': Notice,
};
