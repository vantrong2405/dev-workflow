// Website sections (see site.mjs). Photos come through <Img>, so exported pages bind and refill them from the data.
import { ArrowRight, ChevronDown, Star } from 'lucide-react';
import { Img } from './pic.jsx';

const to = href => (href ? `${href}.html` : '#');
const Btn = ({ label, href, primary }) => <a className="st-btn" data-primary={Boolean(primary)} href={to(href)}>{label}</a>;

export const PhotoHero = ({ image, eyebrow, title, description, actions = [], fields = [], cta, stats = [], align = 'left', height = 600, inset, mascot }) => (
  <section className="st-hero" data-align={align} style={{ '--st-h': `${height}px` }}>
    <Img image={image} alt="" className="st-hero-bg" />
    <div className="st-hero-inner">
      <div className="st-hero-copy">
        {eyebrow && <p className="st-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="st-lead">{description}</p>}
        {actions.length > 0 && <div className="st-actions">{actions.map(item => <Btn key={item.label} {...item} />)}</div>}
        {stats.length > 0 && <dl className="st-hero-stats">{stats.map(item => <div key={item.label}><dt>{item.value}</dt><dd>{item.label}</dd></div>)}</dl>}
      </div>
      {mascot && <div className="st-hero-mascot"><Img image={mascot} alt="" /><span>Chào bạn, mình là Be!</span></div>}
      {inset && !mascot && <figure className="st-hero-inset"><Img image={inset} alt="" /></figure>}
    </div>
    {fields.length > 0 && (
      <div className="st-search">
        {fields.map(item => <div key={item.label}><small>{item.label}</small><b>{item.value}</b></div>)}
        {cta && <span className="st-btn" data-primary="true">{cta}</span>}
      </div>
    )}
  </section>
);

const Head = ({ eyebrow, title, description, link }) => (title || eyebrow ? (
  <header className="st-head">
    <div>{eyebrow && <p className="st-kicker">{eyebrow}</p>}{title && <h2>{title}</h2>}{description && <p>{description}</p>}</div>
    {link && <a className="st-link" href={to(link.href)}>{link.label}<ArrowRight aria-hidden="true" /></a>}
  </header>
) : null);

export const PhotoCards = ({ eyebrow, title, description, link, columns = 3, variant = 'card', items }) => (
  <section className="st-section">
    <Head {...{ eyebrow, title, description, link }} />
    <div className="st-cards" data-variant={variant} style={{ '--st-cols': columns }}>
      {items.map(item => {
        const Card = item.href ? 'a' : 'article';
        return <Card key={item.title} className="st-card" href={item.href ? to(item.href) : undefined}>
          <span className="st-card-media"><Img image={item.image} alt="" />{item.tag && <em>{item.tag}</em>}</span>
          <span className="st-card-body">
            {item.meta && <small>{item.meta}</small>}
            <b>{item.title}</b>
            {item.text && <span>{item.text}</span>}
          </span>
        </Card>;
      })}
    </div>
  </section>
);

export const Split = ({ image, images = [], eyebrow, title, text, bullets = [], actions = [], stat, reverse }) => (
  <section className="st-split" data-reverse={Boolean(reverse)}>
    <div className="st-split-media" data-count={1 + images.length}>
      <Img image={image} alt="" />
      {images.map(src => <Img key={src} image={src} alt="" />)}
      {stat && <div className="st-split-stat"><b>{stat.value}</b><span>{stat.label}</span></div>}
    </div>
    <div className="st-split-copy">
      {eyebrow && <p className="st-kicker">{eyebrow}</p>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {bullets.length > 0 && <ul>{bullets.map(item => <li key={item}>{item}</li>)}</ul>}
      {actions.length > 0 && <div className="st-actions">{actions.map(item => <Btn key={item.label} {...item} />)}</div>}
    </div>
  </section>
);

const initials = name => name.split(/\s+/).slice(-2).map(part => part[0]).join('').toUpperCase();

export const Testimonials = ({ title, description, layout, items }) => (
  <section className="st-section">
    <Head title={title} description={description} />
    <div className="st-quotes" data-layout={layout}>
      {items.map(item => (
        <figure key={item.name} className="st-quote">
          {layout !== 'editorial' && item.rating !== undefined && <span className="st-stars" aria-label={`${item.rating} / 5`}>{[1, 2, 3, 4, 5].map(n => <Star key={n} aria-hidden="true" data-on={n <= Math.round(item.rating)} />)}</span>}
          <blockquote>{item.quote}</blockquote>
          <figcaption>
            {layout !== 'editorial' && (item.image ? <Img image={item.image} alt="" className="st-face" /> : <span className="st-face st-initials">{initials(item.name)}</span>)}
            <span><b>{item.name}</b>{item.role && <small>{item.role}</small>}</span>
            {layout === 'editorial' && item.rating !== undefined && <small className="st-quote-score"><b>{item.rating}</b> / 5</small>}
          </figcaption>
        </figure>
      ))}
    </div>
  </section>
);

export const LogoStrip = ({ title, items }) => (
  <section className="st-logos">
    {title && <p>{title}</p>}
    <ul>{items.map((item, index) => <li key={item} data-style={index % 4}>{item}</li>)}</ul>
  </section>
);

export const StatsBand = ({ image, title, items }) => (
  <section className="st-band" data-photo={image ? 'yes' : 'no'}>
    {image && <Img image={image} alt="" className="st-band-bg" />}
    <div className="st-band-inner">
      {title && <h2>{title}</h2>}
      <dl>{items.map(item => <div key={item.label}><dt>{item.value}</dt><dd>{item.label}</dd></div>)}</dl>
    </div>
  </section>
);

export const Faq = ({ title, description, items, open = 0 }) => (
  <section className="st-faq">
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
    <div className="st-faq-list">
      {items.map((item, index) => (
        <details key={item.q} open={index === open}>
          <summary>{item.q}<ChevronDown aria-hidden="true" /></summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  </section>
);

export const CtaBand = ({ image, eyebrow, title, text, actions }) => (
  <section className="st-cta" data-photo={image ? 'yes' : 'no'}>
    {image && <Img image={image} alt="" className="st-cta-bg" />}
    <div>
      {eyebrow && <p className="st-eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      <div className="st-actions">{actions.map(item => <Btn key={item.label} {...item} />)}</div>
    </div>
  </section>
);

export const siteRenderers = {
  'photo-hero': PhotoHero, 'photo-cards': PhotoCards, split: Split, testimonials: Testimonials,
  'logo-strip': LogoStrip, 'stats-band': StatsBand, faq: Faq, 'cta-band': CtaBand,
};
