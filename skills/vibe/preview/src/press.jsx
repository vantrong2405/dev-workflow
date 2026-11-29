import { ArrowRight, icons } from 'lucide-react';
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

function Review({ title, description, amount, recipient, items, action, back }) {
  return <section className="bank-review">
    <h2>{title}</h2><p>{description}</p>
    <div className="bank-transfer"><span>{recipient}</span><strong>{amount}</strong></div>
    <dl>{items.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="press-actions">{action && <Action {...action} primary />}{back && <Action {...back} />}</div>
  </section>;
}

function StoryCard({ title, desk, summary, time, image, href }) {
  return <a className="press-card" href={`${href}.html`}>
    <Img image={image} />
    <div><small>{desk}</small><h3>{title}</h3><p>{summary}</p><span>{time}</span></div>
  </a>;
}

function Edition({ title, date, lead, items }) {
  return <section className="press-edition">
    <div className="press-masthead"><h2>{title}</h2><p>{date}</p></div>
    <div className="press-edition-grid">
      <div className="press-lead"><StoryCard {...lead} /></div>
      <div className="press-column">{items.map(item => <StoryCard key={item.title} {...item} />)}</div>
    </div>
  </section>;
}

function StoryList({ title, items }) {
  return <section className="press-edition">
    <div className="press-masthead"><h2>{title}</h2></div>
    <div className="press-list">{items.map(item => <StoryCard key={item.title} {...item} />)}</div>
  </section>;
}

function Story({ title, desk, summary, time, author, image, caption, paragraphs, quote, back }) {
  return <article className="press-story">
    <header><small>{desk}</small><h2>{title}</h2><p>{summary}</p><div><strong>{author}</strong><span>{time}</span></div></header>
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

export const pressRenderers = {
  'bank-services': Services,
  'bank-accounts': Accounts,
  'bank-review': Review,
  'press-edition': Edition,
  'press-list': StoryList,
  'press-story': Story,
  'press-notice': Notice,
};
