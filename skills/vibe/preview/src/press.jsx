import { ArrowRight, Check, ReceiptText, icons } from 'lucide-react';
import { FxBackdrop } from './fx.jsx';
import { Img } from './pic.jsx';

function Action({ label, href, primary = false }) {
  return <a className="press-action" data-primary={primary || undefined} href={`${href}.html`}>{label}<ArrowRight aria-hidden="true" /></a>;
}

function Services({ title, items }) {
  return <section className="bank-section">
    <h2>{title}</h2>
    <div className="bank-services">
      {items.map(({ title: label, description, icon, href }) => {
        const Icon = icons[icon];
        return <a href={`${href}.html`} key={label}>
          <span className="bank-icon"><Icon aria-hidden="true" /></span>
          <h3>{label}</h3><p>{description}</p><ArrowRight aria-hidden="true" />
        </a>;
      })}
    </div>
  </section>;
}

function Accounts({ title, description, items, action }) {
  return <section className="bank-section">
    <div className="bank-heading">
      <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      {action && <Action {...action} primary />}
    </div>
    <div className="bank-accounts">
      {items.map(({ title: label, number, balance, detail }) => <article key={number}>
        <div><h3>{label}</h3><span>{number}</span></div>
        <strong>{balance}</strong><p>{detail}</p>
      </article>)}
    </div>
  </section>;
}

function Review({ title, description, amount, recipient, items, action, back, receipt }) {
  return <section className="bank-review" data-receipt={receipt || undefined}>
    <header>
      {receipt && <ReceiptText aria-hidden="true" />}
      <h1>{title}</h1><p>{description}</p>
    </header>
    <div className="bank-transfer"><span>{recipient}</span><strong>{amount}</strong></div>
    <dl>{items.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="press-actions">{action && <Action {...action} primary />}{back && <Action {...back} />}</div>
  </section>;
}

function StoryCard({ title, desk, summary, time, image, href, heading = 'h3', lead = false }) {
  const Heading = heading;
  return <a className="press-card" href={`${href}.html`}>
    <div><small>{desk}</small><Heading>{title}</Heading><p>{summary}</p><span>{time}</span></div>
    <Img image={image} alt="" loading={lead ? 'eager' : 'lazy'} />
  </a>;
}

function Edition({ title, date, lead, items }) {
  return <section className="press-edition">
    <header className="press-masthead"><b>{title}</b><p>{date}</p></header>
    <div className="press-edition-grid">
      <div className="press-lead"><StoryCard {...lead} heading="h1" lead /></div>
      <div className="press-column">{items.map(item => <StoryCard key={item.title} {...item} heading="h2" />)}</div>
    </div>
  </section>;
}

function StoryList({ title, items, layout }) {
  return <section className="press-edition">
    <div className="press-masthead"><h2>{title}</h2></div>
    {layout === 'ranking' ? (
      <ol className="press-ranking">
        {items.map(item => <li key={item.title}><small>{item.desk}</small><a href={`${item.href}.html`}>{item.title}</a></li>)}
      </ol>
    ) : (
      <div className="press-list" data-layout={layout}>{items.map(item => <StoryCard key={item.title} {...item} />)}</div>
    )}
  </section>;
}

function Dossier({ eyebrow, title, description, image, items, effect }) {
  return <section className="press-dossier">
    <div className="press-dossier-art">
      <Img image={image} alt="" />
      {effect && <FxBackdrop {...effect} className="press-dossier-fx" />}
    </div>
    <div className="press-dossier-copy">
      <p className="press-dossier-label">{eyebrow}</p>
      <h2>{title}</h2>
      <p>{description}</p>
      <ol>{items.map(item => <li key={item.label}><Action {...item} /></li>)}</ol>
    </div>
  </section>;
}

function Story({ title, desk, summary, time, author, image, caption, paragraphs, quote, back }) {
  return <article className="press-story">
    <header><small>{desk}</small><h1>{title}</h1><p>{summary}</p><div><strong>{author}</strong><span>{time}</span></div></header>
    <figure><Img image={image} /><figcaption>{caption}</figcaption></figure>
    <div className="press-body">
      {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {quote && <blockquote>{quote}</blockquote>}
      <Action {...back} />
    </div>
  </article>;
}

function Notice({ title, description, icon, action }) {
  const Icon = icons[icon];
  return <section className="press-notice"><span className="bank-icon"><Icon aria-hidden="true" /></span><h2>{title}</h2><p>{description}</p><Action {...action} /></section>;
}

// ---------- bk-: bank marketing sections ----------
const QR_CELLS = Array.from({ length: 81 }, (_, i) => ((i * 37 + (i % 9) * 11 + Math.floor(i / 9) * 7) % 5 < 2));

export function Phone({ title, sub, card, actions = [], rows = [], fields = [], qr, code, button }) {
  return <div className="bk-phone" aria-hidden="true">
    <div className="bk-phone-bar"><span>9:41</span><i /></div>
    <div className="bk-phone-screen">
      <header><b>{title}</b>{sub && <small>{sub}</small>}</header>
      {card && <div className="bk-phone-card"><small>{card.label}</small><strong>{card.value}</strong>{card.note && <span>{card.note}</span>}</div>}
      {actions.length > 0 && <div className="bk-phone-actions">{actions.map(({ label, icon }) => {
        const Icon = icons[icon];
        return <span key={label}><i><Icon /></i>{label}</span>;
      })}</div>}
      {fields.length > 0 && <dl className="bk-phone-fields">{fields.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {qr && <div className="bk-phone-qr">{QR_CELLS.map((on, i) => <i key={i} data-on={on || [0, 1, 9, 10, 7, 8, 16, 17, 63, 64, 72, 73].includes(i) || undefined} />)}</div>}
      {code && <div className="bk-phone-code">{[...code].map((digit, i) => <span key={i}>{digit}</span>)}</div>}
      {rows.length > 0 && <ul className="bk-phone-rows">{rows.map(({ title: label, meta, amount, tone }) => <li key={label + (meta ?? '')}>
        <span><b>{label}</b>{meta && <small>{meta}</small>}</span>{amount && <em data-tone={tone}>{amount}</em>}
      </li>)}</ul>}
      {button && <span className="bk-phone-button">{button}</span>}
    </div>
  </div>;
}

function Feature({ eyebrow, title, text, bullets = [], actions = [], note, image, phone, reverse }) {
  return <section className="bk-feature" data-reverse={reverse || undefined}>
    <div className="bk-feature-media" data-mode={image && phone ? 'both' : image ? 'photo' : 'phone'}>
      {image && <Img image={image} />}
      {phone && <Phone {...phone} />}
    </div>
    <div className="bk-feature-copy">
      {eyebrow && <p className="bk-kicker">{eyebrow}</p>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {bullets.length > 0 && <ul>{bullets.map(item => <li key={item}><Check aria-hidden="true" />{item}</li>)}</ul>}
      {actions.length > 0 && <div className="press-actions">{actions.map(item => <Action key={item.label} {...item} />)}</div>}
      {note && <small>{note}</small>}
    </div>
  </section>;
}

function Steps({ eyebrow, title, text, items }) {
  return <section className="bk-steps">
    <header>{eyebrow && <p className="bk-kicker">{eyebrow}</p>}<h2>{title}</h2>{text && <p>{text}</p>}</header>
    <ol>{items.map(({ title: label, text: body, phone }, index) => <li key={label}>
      <div className="bk-steps-shot"><Phone {...phone} /></div>
      <span className="bk-steps-n">{String(index + 1).padStart(2, '0')}</span>
      <h3>{label}</h3><p>{body}</p>
    </li>)}</ol>
  </section>;
}

function Rates({ eyebrow, title, text, columns, rows, highlight, note, action }) {
  return <section className="bk-rates">
    <div className="bk-rates-copy">
      {eyebrow && <p className="bk-kicker">{eyebrow}</p>}
      <h2>{title}</h2>{text && <p>{text}</p>}
      {action && <div className="press-actions"><Action {...action} /></div>}
    </div>
    <div className="bk-rates-table">
      <table>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={row[0]} data-on={index === highlight || undefined}>{row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}</tr>)}</tbody>
      </table>
      {note && <p>{note}</p>}
    </div>
  </section>;
}

export const pressRenderers = {
  'bk-feature': Feature,
  'bk-steps': Steps,
  'bk-rates': Rates,
  'bank-services': Services,
  'bank-accounts': Accounts,
  'bank-review': Review,
  'press-edition': Edition,
  'press-list': StoryList,
  'press-dossier': Dossier,
  'press-story': Story,
  'press-notice': Notice,
};
