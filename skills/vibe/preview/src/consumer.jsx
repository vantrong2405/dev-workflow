// Consumer block renderers (see consumer.mjs): food delivery (fd-) and courses (ln-). Pattern: src/market.jsx and src/finance.jsx.
import { Bike, Check, ChevronDown, ChevronRight, Clock, Heart, House, Lock, Minus, Plus, Search, Star, Store, icons } from 'lucide-react';
import { Art } from './market.jsx';
import { Img } from './pic.jsx';
import { FxBackdrop } from './fx.jsx';

const Icon = ({ name }) => { const Component = icons[name]; return Component ? <Component aria-hidden="true" /> : null; };
const Link = ({ href, className, children, ...rest }) => (href ? <a className={className} href={`${href}.html`} {...rest}>{children}</a> : <div className={className} {...rest}>{children}</div>);
const Title = ({ title, link }) => (title ? <header className="co-head"><h2>{title}</h2>{link && <span className="co-more">{link}<ChevronRight aria-hidden="true" /></span>}</header> : null);
const Rate = ({ value }) => <span className="co-rate"><Star aria-hidden="true" />{value}</span>;
const Btn = ({ href, primary, icon, children, className = '' }) => <Link href={href} className={`mk-btn ${className}`} data-primary={Boolean(primary)}>{icon && <Icon name={icon} />}{children}</Link>;
// Photo (or emoji fallback) filling a box that is already sized by its own class.
const Photo = ({ image, emoji, alt = '' }) => (image ? <Img image={image} alt={alt} /> : emoji ? <span aria-hidden="true">{emoji}</span> : null);
const hasPhoto = image => (image ? 'has-photo' : '');
// Logos are never photos or emoji: a tinted monogram tile, hue taken from the name.
const hue = name => [...name].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 360, 7);
const initials = name => name.split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const Mono = ({ name, className = '' }) => <span className={`co-mono ${className}`} style={{ '--h': hue(name) }} aria-hidden="true">{initials(name)}</span>;
// Avatar: a portrait when there is one, otherwise the monogram.
const Face = ({ image, name, className }) => (image ? <Art image={image} alt={name} className={className} /> : <Mono name={name} className={className} />);
const Stars = ({ value }) => <span className="mk-stars">{[1, 2, 3, 4, 5].map(n => <Star key={n} aria-hidden="true" data-on={n <= Math.round(value)} />)}</span>;

/* ================= food delivery ================= */
export const FdRestaurants = ({ title, link, layout = 'grid', columns, items }) => (
  <section className="fd-section">
    <Title title={title} link={link} />
    <div className="fd-rests" data-layout={layout} style={{ '--cols': columns }}>
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="fd-rest" data-closed={Boolean(item.closed)}>
          <div className="fd-rest-art">
            <Art emoji={item.emoji} image={item.image} tone={item.tone} alt={item.name} />
            {item.promo && <span className="fd-promo-tag">{item.promo}</span>}
            <span className="fd-heart" aria-hidden="true"><Heart /></span>
            {item.closed && <span className="fd-closed">{item.closed}</span>}
          </div>
          <div className="fd-rest-body">
            <h3>{item.name}</h3>
            <small>{item.cuisine}</small>
            <div className="fd-meta">
              <Rate value={item.rating} /><span className="fd-reviews">{item.reviews}</span>
              <span className="fd-dot" aria-hidden="true" />
              <span><Clock aria-hidden="true" />{item.eta}</span>
              <span className="fd-dot" aria-hidden="true" />
              <span>{item.distance}</span>
            </div>
            <div className="fd-foot"><span className="fd-fee"><Icon name="Bike" />{item.fee}</span>{item.tags && item.tags.map(tag => <i key={tag} className="mk-chip">{tag}</i>)}</div>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

export const FdCollections = ({ title, items }) => (
  <section className="fd-section">
    <Title title={title} />
    <div className="fd-collections" style={{ '--n': items.length }}>
      {items.map((item, index) => (
        <Link key={index} href={item.href} className={`fd-collection ${hasPhoto(item.images || item.image)}`} data-image={item.images || item.image ? undefined : item.tone}>
          {(item.images || (item.image && [item.image])) ? <div className="fd-collage" data-n={(item.images || [1]).length}>{(item.images || [item.image]).map(src => <Img key={src} image={src} alt="" />)}</div> : <span aria-hidden="true">{item.emoji}</span>}
          <div><b>{item.title}</b><small>{item.subtitle}</small></div>
        </Link>
      ))}
    </div>
  </section>
);

export const FdPopular = ({ title, link, items }) => (
  <section className="fd-section">
    <Title title={title} link={link} />
    <div className="fd-popular">
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="fd-pop">
          <div className="fd-pop-art"><Art emoji={item.emoji} image={item.image} tone={item.tone} alt={item.name} /><span className="fd-add" aria-hidden="true"><Plus /></span></div>
          <b>{item.name}</b>
          {item.restaurant && <small>{item.restaurant}</small>}
          <div className="fd-pop-price"><span className="co-price">{item.price}</span>{item.oldPrice && <s>{item.oldPrice}</s>}</div>
          <div className="fd-pop-foot">{item.rating !== undefined && <Rate value={item.rating} />}{item.sold && <span>{item.sold}</span>}</div>
        </Link>
      ))}
    </div>
  </section>
);

export const FdRestaurantHead = ({ name, emoji, image, tone, cuisine, address, open, status, rating, reviews, eta, fee, minimum, perks = [], actions = [] }) => (
  <section className="mk-card fd-head">
    <div className={`fd-cover ${hasPhoto(image)}`} data-image={image ? undefined : tone}>{image ? <Img image={image} alt={name} /> : <><span aria-hidden="true">{emoji}</span><i aria-hidden="true">{emoji}</i><i aria-hidden="true">{emoji}</i></>}</div>
    <div className="fd-head-body">
      <Mono name={name} className="fd-logo" />
      <div className="fd-head-main">
        <h1>{name}</h1>
        <p>{cuisine}</p>
        <small><Icon name="MapPin" />{address}</small>
        <div className="fd-head-status"><span className="fd-open">{status}</span><span>{open}</span></div>
      </div>
      <div className="fd-head-actions">{actions.map(a => <Btn key={a.label} href={a.href} primary={a.primary} icon={a.icon}>{a.label}</Btn>)}</div>
    </div>
    <dl className="fd-info">
      <div><dt>Đánh giá</dt><dd><Rate value={rating} /><span>{reviews}</span></dd></div>
      <div><dt>Giao trong</dt><dd>{eta}</dd></div>
      <div><dt>Phí giao hàng</dt><dd>{fee}</dd></div>
      <div><dt>Đơn tối thiểu</dt><dd>{minimum}</dd></div>
    </dl>
    {perks.length > 0 && <ul className="fd-perks">{perks.map(perk => <li key={perk}><Icon name="Ticket" />{perk}</li>)}</ul>}
  </section>
);

export const FdMenu = ({ categories, active, sections }) => (
  <div className="fd-menu">
    <nav className="mk-card fd-menu-nav" aria-label="Thực đơn">
      {categories.map((label, index) => <span key={label} data-active={index === active}>{label}</span>)}
    </nav>
    <div className="fd-menu-body">
      {sections.map(section => (
        <section key={section.title} className="fd-menu-section">
          <h2>{section.title}</h2>
          {section.note && <p>{section.note}</p>}
          <div className="fd-dishes">
            {section.dishes.map(item => (
              <Link key={item.name} href={item.href} className="mk-card fd-dish-row">
                <div className="fd-dish-text">
                  <b>{item.name}</b>
                  {item.description && <p>{item.description}</p>}
                  <div className="fd-dish-price"><span className="co-price">{item.price}</span>{item.oldPrice && <s>{item.oldPrice}</s>}{item.tag && <i className="fd-hot">{item.tag}</i>}</div>
                </div>
                <div className="fd-dish-art"><Art emoji={item.emoji} image={item.image} tone={item.tone} alt={item.name} /><span className="fd-add" data-on={Boolean(item.qty)} aria-hidden="true">{item.qty ? item.qty : <Plus />}</span></div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  </div>
);

const Qty = ({ value }) => <span className="co-qty"><Minus aria-hidden="true" /><b>{value}</b><Plus aria-hidden="true" /></span>;

export const FdCart = ({ title, restaurant, compact, add, addHref, lines, rows = [], coupon, note, cta, ctaHref }) => (
  <aside className="mk-card fd-cart" data-compact={Boolean(compact)}>
    <header><h2>{title}</h2>{restaurant && <small>{restaurant}</small>}</header>
    {lines.length > 0 && <ul>
      {lines.map(line => (
        <li key={line.name}>
          <Art emoji={line.emoji} image={line.image} tone={line.tone} className="fd-cart-art" alt={line.name} />
          <div><b>{line.name}</b>{line.note && <small>{line.note}</small>}<Qty value={line.qty} /></div>
          <span className="co-price">{line.price}</span>
        </li>
      ))}
    </ul>}
    {add && <Link href={addHref} className="fd-cart-add"><Plus aria-hidden="true" />{add}</Link>}
    {coupon && <div className="fd-coupon"><Icon name="Ticket" /><span>{coupon}</span><ChevronRight aria-hidden="true" /></div>}
    {rows.length > 0 && <dl className="fd-rows">{rows.map(row => <div key={row.label} data-strong={Boolean(row.strong)} data-tone={row.tone}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>}
    {note && <p className="fd-note">{note}</p>}
    {cta && <Link href={ctaHref} className="fd-cta">{cta}</Link>}
  </aside>
);

export const FdDish = ({ name, description, price, emoji, image, tone, rating, sold, tags = [], groups, notes, qty, cta, ctaHref, close, closeHref }) => (
  <section className="mk-card fd-dish">
    <div className={`fd-dish-top ${hasPhoto(image)}`} data-image={image ? undefined : tone}>
      <Photo image={image} emoji={emoji} alt={name} />
      {close && <Link href={closeHref} className="fd-close"><Icon name="X" />{close}</Link>}
    </div>
    <div className="fd-dish-info">
      <div className="fd-dish-title"><h1>{name}</h1><span className="co-price big">{price}</span></div>
      <p>{description}</p>
      <div className="fd-dish-tags">{rating !== undefined && <Rate value={rating} />}{sold && <span>{sold}</span>}{tags.map(tag => <i key={tag} className="mk-chip">{tag}</i>)}</div>
    </div>
    {groups.map(group => (
      <fieldset key={group.title} className="fd-group">
        <legend><b>{group.title}</b><small>{group.hint}</small>{group.required && <em>Bắt buộc</em>}</legend>
        {group.options.map(option => (
          <label key={option.label} data-selected={Boolean(option.selected)}>
            <span className="fd-pick" data-kind={group.kind} data-on={Boolean(option.selected)}>{option.selected && group.kind === 'check' && <Check aria-hidden="true" />}</span>
            <span className="fd-opt">{option.label}</span>
            {option.price && <span className="fd-opt-price">{option.price}</span>}
          </label>
        ))}
      </fieldset>
    ))}
    <div className="fd-notes"><b>Ghi chú cho quán</b><span>{notes}</span></div>
    <footer className="fd-dish-foot"><Qty value={qty} /><Link href={ctaHref} className="fd-cta">{cta}</Link></footer>
  </section>
);

export const FdTracker = ({ status, eta, etaNote, steps, route, map }) => (
  <section className="mk-card fd-tracker">
    <div className="fd-eta">
      <div><small>{status}</small><b>{eta}</b><span>{etaNote}</span></div>
      <ol>
        {steps.map(step => (
          <li key={step.label} data-done={Boolean(step.done)} data-current={Boolean(step.current)}>
            <span><Icon name={step.icon} /></span><em>{step.label}</em>
          </li>
        ))}
      </ol>
    </div>
    <div className={`fd-map${map ? ' has-photo' : ''}`} aria-label="Bản đồ giao hàng">
      {map ? <Img image={map} alt="" /> : <><i className="fd-park" /><i className="fd-park two" /><i className="fd-river" /></>}
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <path className="fd-road" d="M0 18 H100 M0 44 H100 M22 0 V60 M52 0 V60 M80 0 V60" />
        <path className="fd-route-bg" d="M18 46 H52 V18 H82" />
        <path className="fd-route" d="M18 46 H52 V18 H82" />
      </svg>
      <span className="fd-pin from" style={{ left: '18%', top: '76%' }}><b><Store aria-hidden="true" /></b><em>{route.from}</em></span>
      <span className="fd-pin to" style={{ left: '82%', top: '30%' }}><b><House aria-hidden="true" /></b><em>{route.to}</em></span>
      <span className="fd-bike" style={{ left: '52%', top: '48%' }}><Bike aria-hidden="true" /></span>
      <span className="fd-distance">{route.distance}</span>
      {map && <small className="fd-attr">© OpenStreetMap contributors</small>}
    </div>
  </section>
);

export const FdCourier = ({ name, emoji, image, vehicle, plate, rating, trips, note, actions }) => (
  <section className="mk-card fd-courier">
    <Face image={image} name={name} className="fd-courier-art" />
    <div className="fd-courier-main"><b>{name}</b><small>{vehicle}</small><span className="fd-plate">{plate}</span><div className="fd-courier-meta"><Rate value={rating} /><span>{trips}</span></div></div>
    {note && <p>{note}</p>}
    <div className="fd-courier-actions">{actions.map(a => <span key={a.label} className="mk-btn" data-primary={Boolean(a.primary)}><Icon name={a.icon} />{a.label}</span>)}</div>
  </section>
);

/* ================= online courses ================= */
export const LnHero = ({ eyebrow, title, description, search, searchHref, popularLabel, popular = [], stats = [], emoji, image, tone, floats = [], effect, layout }) => (
  <section className="ln-hero" data-image={tone} data-effect={effect ? true : undefined} data-layout={layout}>
    <div className="ln-hero-text">
      {eyebrow && <em>{eyebrow}</em>}
      <h1>{title}</h1>
      <p>{description}</p>
      {layout === 'studio'
        ? <Link href={searchHref} className="ln-studio-link">{search}<ChevronRight aria-hidden="true" /></Link>
        : <Link href={searchHref} className="ln-search"><Search aria-hidden="true" /><span>{search}</span><b>Tìm khóa học</b></Link>}
      {popular.length > 0 && <div className="ln-popular">{popularLabel && <small>{popularLabel}</small>}{popular.map(item => <span key={item}>{item}</span>)}</div>}
      {stats.length > 0 && <dl className="ln-hero-stats">{stats.map(s => <div key={s.label}><dd>{s.value}</dd><dt>{s.label}</dt></div>)}</dl>}
    </div>
    <div className="ln-hero-art" aria-hidden="true">
      {image ? <div className="ln-hero-photo has-photo"><Img image={image} alt="" /></div> : <span className="ln-hero-emoji">{emoji}</span>}
      {effect && <FxBackdrop {...effect} className="ln-hero-fx" />}
      {floats.map((f, index) => <div key={f.title} className="ln-float" data-n={index}><span>{f.image ? <Img image={f.image} alt="" /> : f.icon ? <Icon name={f.icon} /> : f.emoji}</span><div><b>{f.title}</b><small>{f.subtitle}</small></div></div>)}
    </div>
  </section>
);

export const LnCourses = ({ title, link, layout = 'grid', columns, items }) => (
  <section className="ln-section">
    <Title title={title} link={link} />
    <div className="ln-courses" data-layout={layout} style={{ '--cols': columns }}>
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="mk-card ln-course">
          <div className="ln-course-art"><Art emoji={item.emoji} image={item.image} tone={item.tone} alt={item.title} />{item.tag && <span className="ln-tag">{item.tag}</span>}</div>
          <div className="ln-course-body">
            <h3>{item.title}</h3>
            <small>{item.instructor}</small>
            {item.rating !== undefined && <div className="ln-course-rate"><b>{item.rating}</b><Stars value={item.rating} />{item.reviews && <span>{item.reviews}</span>}</div>}
            <div className="ln-course-meta"><i>{item.level}</i><span><Clock aria-hidden="true" />{item.duration}</span>{item.lessons && <span>{item.lessons}</span>}{item.students && <span>{item.students}</span>}</div>
            <div className="ln-course-price"><b>{item.price}</b>{item.oldPrice && <s>{item.oldPrice}</s>}</div>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

export const LnPaths = ({ title, link, items }) => (
  <section className="ln-section">
    <Title title={title} link={link} />
    <div className="ln-paths" style={{ '--n': items.length }}>
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="mk-card ln-path">
          <div className={`ln-path-top ${hasPhoto(item.image)}`} data-image={item.image ? undefined : item.tone}><Photo image={item.image} emoji={item.emoji} alt={item.title} /><i>{item.level}</i></div>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <ol>{item.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <div className="ln-path-foot"><span>{item.courses}</span><span>{item.hours}</span><ChevronRight aria-hidden="true" /></div>
        </Link>
      ))}
    </div>
  </section>
);

export const LnInstructors = ({ title, link, items }) => (
  <section className="ln-section">
    <Title title={title} link={link} />
    <div className="ln-instructors" style={{ '--n': items.length }}>
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="mk-card ln-teacher">
          <Face image={item.image} name={item.name} className="ln-avatar" />
          <b>{item.name}</b><small>{item.role}</small>
          <div className="ln-teacher-meta"><Rate value={item.rating} /><span>{item.students}</span><span>{item.courses}</span></div>
        </Link>
      ))}
    </div>
  </section>
);

export const LnCourseHero = ({ crumbs, tag, title, description, rating, ratingCount, students, instructor, instructorHref, updated, language, badges = [], emoji, image, tone, price, oldPrice, discount, deadline, primary, primaryHref, secondary, includes, guarantee }) => (
  <section className="ln-chero">
    <div className="ln-chero-text">
      <nav className="mk-crumbs">{crumbs.map((c, i) => <span key={c}>{c}{i < crumbs.length - 1 && <ChevronRight aria-hidden="true" />}</span>)}</nav>
      {tag && <em className="ln-eyebrow">{tag}</em>}
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="ln-chero-meta"><b>{rating}</b><Stars value={rating} /><span>{ratingCount}</span><span>{students}</span></div>
      <div className="ln-chero-by">Giảng viên <Link href={instructorHref} className="ln-by">{instructor}</Link></div>
      <div className="ln-chero-by"><span><Icon name="CalendarDays" />{updated}</span><span><Icon name="Globe" />{language}</span></div>
      {badges.length > 0 && <div className="ln-badges">{badges.map(b => <i key={b}>{b}</i>)}</div>}
    </div>
    <aside className="mk-card ln-buy">
      <div className={`ln-buy-art ${hasPhoto(image)}`} data-image={image ? undefined : tone}><Photo image={image} emoji={emoji} alt={title} /><i><Icon name="Play" />Xem giới thiệu</i></div>
      <div className="ln-buy-body">
        <div className="ln-buy-price"><b>{price}</b>{oldPrice && <s>{oldPrice}</s>}{discount && <span className="ln-off">{discount}</span>}</div>
        {deadline && <p className="ln-deadline"><Icon name="Clock" />{deadline}</p>}
        <Btn href={primaryHref} primary className="big">{primary}</Btn>
        <Btn className="big">{secondary}</Btn>
        <ul>{includes.map(inc => <li key={inc.label}><Icon name={inc.icon} />{inc.label}</li>)}</ul>
        {guarantee && <small>{guarantee}</small>}
      </div>
    </aside>
  </section>
);

export const LnLearn = ({ title, columns = 2, bullet = 'check', items }) => (
  <section className="mk-card ln-learn">
    <h2>{title}</h2>
    <ul style={{ '--cols': columns }} data-bullet={bullet}>{items.map(item => <li key={item}><span aria-hidden="true">{bullet === 'check' && <Check />}</span>{item}</li>)}</ul>
  </section>
);

const kindIcon = { video: 'CirclePlay', read: 'FileText', quiz: 'ClipboardCheck', code: 'Code' };
export const LnSyllabus = ({ title, summary, expand, sections }) => (
  <section className="mk-card ln-syllabus">
    <header><div><h2>{title}</h2><small>{summary}</small></div>{expand && <span className="co-more">{expand}</span>}</header>
    {sections.map(section => (
      <div key={section.title} className="ln-acc" data-open={Boolean(section.open)}>
        <div className="ln-acc-head"><ChevronDown aria-hidden="true" /><b>{section.title}</b><small>{section.meta}</small></div>
        {section.open && <ul>{section.lessons.map(l => (
          <li key={l.title}><Icon name={kindIcon[l.kind]} /><span>{l.title}</span>{l.preview && <em>Học thử</em>}<time>{l.duration}</time></li>
        ))}</ul>}
      </div>
    ))}
  </section>
);

export const LnInstructor = ({ name, role, emoji, image, tone, bio, stats, links = [], action, compact, href }) => (
  <section className="mk-card ln-instructor" data-compact={Boolean(compact)}>
    <Face image={image} name={name} className="ln-avatar big" />
    <div className="ln-inst-main">
      <h2>{name}</h2><small>{role}</small>
      <dl>{stats.map(s => <div key={s.label}><dd>{s.value}</dd><dt>{s.label}</dt></div>)}</dl>
      <div className="ln-bio">{bio.map(p => <p key={p}>{p}</p>)}</div>
      {links.length > 0 && <div className="ln-links">{links.map(l => <span key={l}>{l}</span>)}</div>}
      {action && <Btn href={href} primary>{action}</Btn>}
    </div>
  </section>
);

export const LnPlayer = ({ title, section, emoji, image, tone, time, total, progress, captions, speed, quality, prev, prevHref, next, nextHref }) => (
  <section className="ln-player">
    <div className={`ln-screen ${hasPhoto(image)}`}>
      {image ? <Img image={image} alt="" /> : <span className="ln-screen-art" aria-hidden="true">{emoji}</span>}
      <div className="ln-screen-title"><small>{section}</small><b>{title}</b></div>
      <span className="ln-play" aria-hidden="true"><Icon name="Play" /></span>
      <div className="ln-bar">
        <div className="ln-track"><i style={{ width: `${progress}%` }} /><u style={{ left: `${progress}%` }} /></div>
        <div className="ln-controls"><Icon name="Play" /><time>{time}<em>/</em>{total}</time><span>{captions}</span><span>{speed}</span><span>{quality}</span></div>
      </div>
    </div>
    <div className="ln-player-nav">
      {prev ? <Btn href={prevHref}>{prev}</Btn> : <span />}
      {next && <Btn href={nextHref} primary>{next}</Btn>}
    </div>
  </section>
);

export const LnOutline = ({ title, display, progress, href, sections }) => (
  <aside className="mk-card ln-outline">
    <header><b>{title}</b><div className="ln-meter"><i style={{ width: `${progress}%` }} /></div><small>{display}</small></header>
    <div className="ln-outline-body">
      {sections.map(section => (
        <div key={section.title} className="ln-osec">
          <div className="ln-osec-head"><b>{section.title}</b><small>{section.meta}</small></div>
          <ul>{section.lessons.map(l => (
            <li key={l.title}>
              <Link href={l.state === 'current' ? undefined : href} className="ln-lesson" data-state={l.state}>
                <span className="ln-tick">{l.state === 'done' ? <Check aria-hidden="true" /> : l.state === 'locked' ? <Lock aria-hidden="true" /> : l.state === 'current' ? <Icon name="Play" /> : null}</span>
                <span className="ln-lesson-title">{l.title}</span><time>{l.duration}</time>
              </Link>
            </li>
          ))}</ul>
        </div>
      ))}
    </div>
  </aside>
);

export const LnDiscuss = ({ tabs, active, composer, items }) => (
  <section className="mk-card ln-discuss">
    <div className="ln-tabs">{tabs.map((t, i) => <span key={t} data-active={i === active}>{t}</span>)}</div>
    <div className="ln-composer"><Icon name="Pencil" /><span>{composer}</span></div>
    <ul>{items.map(item => (
      <li key={item.author + item.time}>
        <Face image={item.image} name={item.author} className="ln-mini" />
        <div><div className="ln-who"><b>{item.author}</b>{item.badge && <i>{item.badge}</i>}<time>{item.time}</time></div><p>{item.text}</p>{item.meta && <small data-answered={Boolean(item.answered)}>{item.meta}</small>}</div>
      </li>
    ))}</ul>
  </section>
);

const Ring = ({ value, display }) => {
  const r = 26; const c = 2 * Math.PI * r;
  return (
    <span className="ln-ring">
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r={r} /><circle cx="32" cy="32" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 32 32)" /></svg>
      <b>{display}</b>
    </span>
  );
};

export const LnProgress = ({ title, link, items }) => (
  <section className="ln-section">
    <Title title={title} link={link} />
    <div className="ln-progress">
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="mk-card ln-prog">
          <Art emoji={item.emoji} image={item.image} tone={item.tone} className="ln-prog-art" alt={item.title} />
          <div className="ln-prog-main"><b>{item.title}</b><small>{item.instructor}</small><p><Icon name="CirclePlay" />{item.next}</p><span className="ln-prog-lesson">{item.lesson}</span></div>
          <Ring value={item.value} display={item.display} />
          <span className="ln-prog-cta mk-btn" data-primary="true">{item.cta}</span>
        </Link>
      ))}
    </div>
  </section>
);

export const LnStreak = ({ title, streak, unit, note, days, goal }) => (
  <section className="mk-card ln-streak">
    <h2>{title}</h2>
    <div className="ln-streak-top"><span className="ln-flame"><Icon name="Flame" /></span><div><b>{streak}</b><small>{unit}</small></div></div>
    <p>{note}</p>
    <ul className="ln-days">{days.map(d => <li key={d.label} data-state={d.state}><span>{d.state === 'done' && <Check aria-hidden="true" />}</span><em>{d.label}</em></li>)}</ul>
    <div className="ln-goal">
      <div><b>{goal.label}</b><span>{goal.display}</span></div>
      <div className="ln-meter"><i style={{ width: `${Math.min(100, (goal.done / goal.total) * 100)}%` }} /></div>
      <small>{goal.hint}</small>
    </div>
  </section>
);

export const LnAchievements = ({ title, link, items }) => (
  <section className="mk-card ln-ach">
    <header><h2>{title}</h2>{link && <span className="co-more">{link}</span>}</header>
    <ul>{items.map(item => (
      <li key={item.title} data-earned={Boolean(item.earned)}>
        <span className="ln-medal" aria-hidden="true">{item.icon ? <Icon name={item.icon} /> : item.emoji}</span>
        <div><b>{item.title}</b><small>{item.description}</small></div>
        {item.progress && <em>{item.progress}</em>}
      </li>
    ))}</ul>
  </section>
);

const star = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 5.5 : 13; return `${(40 + r * Math.cos(a)).toFixed(1)},${(36 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const Seal = () => (
  <svg className="ln-seal" viewBox="0 0 80 100" aria-hidden="true">
    <path className="rib" d="M24 58 L14 94 L28 87 L36 98 L43 62Z" /><path className="rib" d="M56 58 L66 94 L52 87 L44 98 L37 62Z" />
    <circle className="edge" cx="40" cy="36" r="33" /><circle className="face" cx="40" cy="36" r="27" /><circle className="inner" cx="40" cy="36" r="22" /><polygon className="star" points={star} />
  </svg>
);

export const LnCertificate = ({ org, title, intro, name, course, detail, date, code, emoji, image, signatory, verify }) => (
  <section className="ln-cert">
    <div className="ln-cert-in">
      {image && <Img className="ln-cert-bg" image={image} alt="" />}
      <header><span className="ln-cert-logo"><Icon name="GraduationCap" /></span><b>{org}</b></header>
      <em>{title}</em>
      <p>{intro}</p>
      <h2>{name}</h2>
      <p>{detail}</p>
      <h3>{course}</h3>
      <footer>
        <div><time>{date}</time><small>Ngày cấp</small></div>
        <Seal />
        <div className="ln-sign"><b>{signatory.name}</b><small>{signatory.role}</small></div>
      </footer>
      <div className="ln-verify"><Icon name="QrCode" /><div><small>Mã chứng chỉ</small><b>{code}</b><small>{verify}</small></div></div>
    </div>
  </section>
);

export const consumerRenderers = {
  'fd-restaurants': FdRestaurants, 'fd-collections': FdCollections, 'fd-popular': FdPopular, 'fd-restaurant-head': FdRestaurantHead, 'fd-menu': FdMenu,
  'fd-cart': FdCart, 'fd-dish': FdDish, 'fd-tracker': FdTracker, 'fd-courier': FdCourier,
  'ln-hero': LnHero, 'ln-courses': LnCourses, 'ln-paths': LnPaths, 'ln-instructors': LnInstructors, 'ln-course-hero': LnCourseHero, 'ln-learn': LnLearn,
  'ln-syllabus': LnSyllabus, 'ln-instructor': LnInstructor, 'ln-player': LnPlayer, 'ln-outline': LnOutline, 'ln-discuss': LnDiscuss,
  'ln-progress': LnProgress, 'ln-streak': LnStreak, 'ln-achievements': LnAchievements, 'ln-certificate': LnCertificate,
};
