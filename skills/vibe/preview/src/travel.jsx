// Travel block renderers (see travel.mjs). Pattern: src/market.jsx and src/finance.jsx.
// Pictures are photos (`image`), with the emoji tile only as a fallback; `href` is a screen id (exported as <id>.html).
import { Img } from './pic.jsx';
import { FxBackdrop } from './fx.jsx';
import { ArrowLeftRight, Check, ChevronLeft, ChevronRight, Heart, LogOut, MapPin, Plane, Search as SearchIcon, Star, X, icons } from 'lucide-react';

const Icon = ({ name }) => { const Component = icons[name]; return Component ? <Component aria-hidden="true" /> : null; };
const Link = ({ href, className, children, ...rest }) => (href ? <a className={className} href={`${href}.html`} {...rest}>{children}</a> : <div className={className} {...rest}>{children}</div>);
const Art = ({ image, emoji, tone = 'accent', className = '', alt = '' }) => (image
  ? <div className={`tr-art has-photo ${className}`}><Img image={image} alt={alt} /></div>
  : <div data-image={tone} className={`tr-art ${className}`}>{emoji && <span aria-hidden="true">{emoji}</span>}</div>);
const Stars = ({ value }) => <span className="tr-stars" aria-label={`${value} / 5`}>{[1, 2, 3, 4, 5].map(n => <Star key={n} aria-hidden="true" data-on={n <= value} />)}</span>;
const Btn = ({ href, primary, icon, children, className = '' }) => <Link href={href} className={`tr-btn ${className}`} data-primary={Boolean(primary)}>{icon && <Icon name={icon} />}{children}</Link>;
const Tabs = ({ items, active }) => <div className="tr-tabs">{items.map((item, index) => <span key={item} data-active={index === active}>{item}</span>)}</div>;

// Deterministic pseudo-random numbers so a QR placeholder and a barcode look real but need no library.
const hash = seed => [...seed].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const random = seed => { let s = hash(seed) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; }; };
const Qr = ({ seed }) => {
  const n = 25;
  const next = random(seed);
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);
  const cells = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && next() > 0.5) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  const eye = (x, y) => <g key={`${x}${y}`}><rect x={x} y={y} width="7" height="7" /><rect x={x + 1} y={y + 1} width="5" height="5" className="gap" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>;
  return <svg className="tr-qr" viewBox={`-1 -1 ${n + 2} ${n + 2}`} shape-rendering="crispEdges" role="img" aria-label="QR">{cells}{eye(0, 0)}{eye(n - 7, 0)}{eye(0, n - 7)}</svg>;
};
const Barcode = ({ seed }) => {
  const next = random(`${seed}-bar`);
  let x = 0;
  const bars = [];
  for (let i = 0; i < 46; i++) { const w = 1 + Math.floor(next() * 3); if (i % 2 === 0) bars.push(<rect key={i} x={x} y="0" width={w} height="40" />); x += w; }
  return <svg className="tr-barcode" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" role="img" aria-label="Barcode">{bars}</svg>;
};

const Search = ({ compact, layout, eyebrow, title, description, tabs, fields, swap, cta, href, chips = [], decor = [], image, effect }) => (
  <section className="tr-search" data-layout={layout} data-compact={Boolean(compact)} data-photo={Boolean(image && !compact)}>
    {image && !compact && <><Img image={image} alt="" className="tr-hero-img" loading="eager" /><div className="tr-hero-scrim" aria-hidden="true" /></>}
    {!compact && (
      <div className="tr-hero" data-effect={effect ? true : undefined}>
        <div>{eyebrow && <em>{eyebrow}</em>}{title && <h1>{title}</h1>}{description && <p>{description}</p>}</div>
        {effect ? <FxBackdrop {...effect} className="tr-hero-fx" /> : decor.length > 0 && <div className="tr-decor" aria-hidden="true">{decor.map(item => <span key={item}>{item}</span>)}</div>}
      </div>
    )}
    <div className="tr-searchcard">
      {tabs && <Tabs items={tabs.items} active={tabs.active} />}
      <div className="tr-bar" style={{ '--cols': fields.reduce((sum, field) => sum + (field.span ?? 1), 0) }}>
        {fields.map((field, index) => (
          <div key={field.label} className="tr-field" style={{ gridColumn: `span ${field.span ?? 1}` }}>
            <span className="tr-field-icon"><Icon name={field.icon} /></span>
            <div><small>{field.label}</small><b>{field.value}</b>{field.sub && <em>{field.sub}</em>}</div>
            {swap && index === 0 && <span className="tr-swap"><ArrowLeftRight aria-hidden="true" /></span>}
          </div>
        ))}
        <Link href={href} className="tr-go"><SearchIcon aria-hidden="true" />{cta}</Link>
      </div>
      {chips.length > 0 && <ul className="tr-quick">{chips.map(chip => <li key={chip}><Check aria-hidden="true" />{chip}</li>)}</ul>}
    </div>
  </section>
);

const Head = ({ title, link }) => <header className="tr-head"><h2>{title}</h2>{link && <span className="tr-more">{link}<ChevronRight aria-hidden="true" /></span>}</header>;

const Routes = ({ title, link, items }) => (
  <section className="tr-section">
    <Head title={title} link={link} />
    <div className="tr-route-grid">
      {items.map(item => (
        <Link key={item.fromCode + item.toCode} href={item.href} className="tr-route">
          <div className={`tr-route-art${item.image ? ' has-photo' : ''}`} data-image={item.image ? undefined : item.tone}>
            {item.image ? <Img image={item.image} alt={item.to} /> : <span aria-hidden="true">{item.emoji}</span>}
            {item.tag && <i>{item.tag}</i>}
            <b>{item.toCode}</b>
          </div>
          <div className="tr-route-body">
            <h3>{item.from}<ChevronRight aria-hidden="true" />{item.to}</h3>
            <small><span>{item.fromCode}</span> - <span>{item.toCode}</span>{item.dates && <> · <span>{item.dates}</span></>}</small>
            <p>Từ <strong>{item.price}</strong></p>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

const Calendar = ({ title, description, items }) => (
  <section className="tr-card tr-calendar">
    <header><div><h2>{title}</h2>{description && <p>{description}</p>}</div><span className="tr-arrows"><ChevronLeft aria-hidden="true" /><ChevronRight aria-hidden="true" /></span></header>
    <div className="tr-cal-row" style={{ '--n': items.length }}>
      {items.map(item => (
        <div key={item.date} className="tr-cal-day" data-active={Boolean(item.active)} data-cheapest={Boolean(item.cheapest)}>
          <small>{item.label}</small><b>{item.date}</b><strong>{item.price}</strong>
        </div>
      ))}
    </div>
  </section>
);

const Results = ({ sort, count, flights, more }) => (
  <section className="tr-results">
    <div className="tr-card tr-sort">
      {sort.items.map((item, index) => <div key={item.label} data-active={index === sort.active}><b>{item.label}</b>{item.sub && <small>{item.sub}</small>}</div>)}
    </div>
    <p className="tr-count">{count}</p>
    {flights.map(item => (
      <article key={item.code + item.depart} className="tr-card tr-flight">
        {item.tag && <span className="tr-flag">{item.tag}</span>}
        <div className="tr-air">
          <span className="tr-mark" data-image={item.tone}>{item.mark}</span>
          <div><b>{item.airline}</b><small>{item.code}</small></div>
        </div>
        <div className="tr-leg">
          <div><b>{item.depart}</b><small>{item.from}</small></div>
          <div className="tr-line" data-stops={item.stopsTone ?? 'direct'}>
            <small>{item.duration}</small>
            <i><Plane aria-hidden="true" /></i>
            <small>{item.stops}</small>
            {item.stopNote && <em>{item.stopNote}</em>}
          </div>
          <div><b>{item.arrive}</b><small>{item.to}</small></div>
        </div>
        {item.perks && <ul className="tr-perklist">{item.perks.map(perk => <li key={perk}><Check aria-hidden="true" />{perk}</li>)}</ul>}
        <div className="tr-buy">
          {item.oldPrice && <s>{item.oldPrice}</s>}
          <strong>{item.price}</strong>
          <small>{item.unit ?? '/ khách'}</small>
          <Btn href={item.href} primary>{item.cta}</Btn>
          {item.left && <em>{item.left}</em>}
        </div>
      </article>
    ))}
    {more && <div className="tr-loadmore"><span>{more}</span></div>}
  </section>
);

const Fares = ({ title, description, columns }) => (
  <section className="tr-fares">
    <header><h2>{title}</h2>{description && <p>{description}</p>}</header>
    <div className="tr-fare-grid" style={{ '--n': columns.length }}>
      {columns.map(col => (
        <div key={col.name} className="tr-card tr-fare" data-featured={Boolean(col.featured)} data-image={col.tone}>
          {col.tag && <span className="tr-flag">{col.tag}</span>}
          <h3>{col.name}</h3>
          {col.subtitle && <p>{col.subtitle}</p>}
          <div className="tr-fare-price"><strong>{col.price}</strong>{col.unit && <small>{col.unit}</small>}</div>
          <ul>{col.features.map(f => <li key={f.label} data-on={f.on}>{f.on ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}{f.label}</li>)}</ul>
          <Btn href={col.href} primary={col.featured}>{col.cta}</Btn>
        </div>
      ))}
    </div>
  </section>
);

const Itinerary = ({ compact, title, tag, price, priceLabel, legs, effect }) => (compact ? (
  <section className="tr-card tr-trip-bar">
    {legs.map(l => (
      <div key={l.flight} className="tr-bar-leg">
        <Plane aria-hidden="true" />
        <b>{l.depart.code}</b><span>{l.depart.time}</span><i /><span>{l.arrive.time}</span><b>{l.arrive.code}</b>
        <small><span>{l.date}</span> · <span>{l.airline}</span> <span>{l.flight}</span></small>
      </div>
    ))}
    {price && <div className="tr-bar-price">{priceLabel && <small>{priceLabel}</small>}<strong>{price}</strong></div>}
  </section>
) : (
  <section className="tr-card tr-itinerary" data-route-map={effect ? true : undefined}>
    {(title || tag) && <header>{title && <h2>{title}</h2>}{tag && <span className="tr-pill">{tag}</span>}</header>}
    {effect && <FxBackdrop {...effect} className="tr-itinerary-map" />}
    {legs.map(l => (
      <div key={l.flight + l.date} className="tr-leg-block">
        <div className="tr-leg-head"><span className="tr-mark" data-image="accent"><Plane aria-hidden="true" /></span><b>{l.airline}</b><small><span>{l.flight}</span>{l.cabin && <> · <span>{l.cabin}</span></>}{l.aircraft && <> · <span>{l.aircraft}</span></>}</small><time>{l.date}</time></div>
        <ol className="tr-timeline">
          <li><time>{l.depart.time}</time><span /><div><b>{l.depart.code} · {l.depart.city}</b>{l.depart.airport && <small>{l.depart.airport}</small>}</div></li>
          <li className="tr-dur"><time /><span /><div><small>{l.duration}</small></div></li>
          <li><time>{l.arrive.time}</time><span /><div><b>{l.arrive.code} · {l.arrive.city}</b>{l.arrive.airport && <small>{l.arrive.airport}</small>}</div></li>
        </ol>
        {l.layover && <p className="tr-layover">{l.layover}</p>}
      </div>
    ))}
  </section>
));

const SeatMap = ({ title, aircraft, cabin, letters, aisleAfter, rows, legend, side }) => (
  <section className="tr-seat-wrap">
    <div className="tr-card tr-seat-stage">
      <header><div><h2>{title}</h2><small>{aircraft}</small></div><span className="tr-pill">{cabin}</span></header>
      <div className="tr-plane">
        <div className="tr-nose" aria-hidden="true"><i /><span /></div>
        <div className="tr-letters">
          <div className="tr-sgrp">{letters.slice(0, aisleAfter).map(l => <b key={l}>{l}</b>)}</div>
          <i />
          <div className="tr-sgrp">{letters.slice(aisleAfter).map(l => <b key={l}>{l}</b>)}</div>
        </div>
        <div className="tr-rows">
          {rows.map(r => (
            <div key={r.n} className="tr-srow" data-exit={Boolean(r.exit)}>
              <div className="tr-sgrp">{r.seats.slice(0, aisleAfter).map((s, i) => <Seat key={i} status={s} label={`${r.n}${letters[i]}`} />)}</div>
              <b className="tr-sn">{r.n}</b>
              <div className="tr-sgrp">{r.seats.slice(aisleAfter).map((s, i) => <Seat key={i} status={s} label={`${r.n}${letters[aisleAfter + i]}`} />)}</div>
              {r.exit && <><span className="tr-exit l"><LogOut aria-hidden="true" /></span><span className="tr-exit r"><LogOut aria-hidden="true" /></span></>}
            </div>
          ))}
        </div>
        <div className="tr-tail" aria-hidden="true" />
      </div>
    </div>
    <aside className="tr-card tr-seat-side">
      <h3>{side.title}</h3>
      <ul className="tr-pax">
        {side.passengers.map(p => (
          <li key={p.name} data-active={Boolean(p.active)}>
            <span className="tr-seat-badge">{p.seat}</span>
            <div><b>{p.name}</b><small>{p.kind}</small></div>
            <strong>{p.price}</strong>
          </li>
        ))}
      </ul>
      <ul className="tr-legend">{legend.map(item => <li key={item.status}><Seat status={item.status} small />{item.label}</li>)}</ul>
      <dl className="tr-rows-sum">{side.rows.map(r => <div key={r.label} data-strong={Boolean(r.strong)}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>
      <Btn href={side.href} primary className="big">{side.cta}</Btn>
      {side.note && <small className="tr-note">{side.note}</small>}
    </aside>
  </section>
);
const Seat = ({ status, label, small }) => <i className="tr-seat" data-s={status} data-small={Boolean(small)} aria-label={label ? `${label} ${status}` : undefined}>{status === 'selected' && <Check aria-hidden="true" />}{status === 'taken' && <X aria-hidden="true" />}</i>;

const Boarding = ({ airline, mark, flight, cabin, date, status, from, to, duration, passenger, seat, gate, boarding, terminal, booking, note, actions }) => (
  <section className="tr-boarding">
    <div className="tr-bp">
      <div className="tr-bp-main">
        <header>
          <span className="tr-bp-mark">{mark}</span>
          <div><b>{airline}</b><small>{flight} · {cabin}</small></div>
          <span className="tr-bp-status"><Check aria-hidden="true" />{status}</span>
        </header>
        <div className="tr-bp-route">
          <div><strong>{from.code}</strong><span>{from.city}</span><time>{from.time}</time></div>
          <div className="tr-bp-path"><small>{duration}</small><i><Plane aria-hidden="true" /></i><small>{date}</small></div>
          <div className="r"><strong>{to.code}</strong><span>{to.city}</span><time>{to.time}</time></div>
        </div>
        <dl className="tr-bp-grid">
          <div className="wide"><dt>Hành khách</dt><dd>{passenger}</dd></div>
          <div><dt>Cổng</dt><dd>{gate}</dd></div>
          <div><dt>Ghế</dt><dd className="hot">{seat}</dd></div>
          <div><dt>Lên máy bay</dt><dd>{boarding}</dd></div>
          {terminal && <div><dt>Nhà ga</dt><dd>{terminal}</dd></div>}
        </dl>
        {note && <p className="tr-bp-note">{note}</p>}
      </div>
      <div className="tr-bp-stub">
        <div className="tr-qr-box"><Qr seed={booking + passenger} /></div>
        <b>{booking}</b>
        <Barcode seed={booking} />
      </div>
    </div>
    {actions.length > 0 && <div className="tr-bp-actions">{actions.map(a => <Btn key={a.label} href={a.href} primary={a.primary} icon={a.icon}>{a.label}</Btn>)}</div>}
  </section>
);

const Trips = ({ tabs, trips }) => (
  <section className="tr-trips">
    <div className="tr-card tr-trip-tabs"><Tabs items={tabs.items} active={tabs.active} /></div>
    {trips.map(t => (
      <article key={t.booking} className="tr-card tr-trip">
        <div className={`tr-trip-date${t.image ? ' has-photo' : ''}`}>{t.image && <Img image={t.image} alt={t.to.city} />}<b>{t.date}</b>{t.month && <small>{t.month}</small>}</div>
        <div className="tr-trip-main">
          <div className="tr-trip-top"><span className="tr-status" data-tone={t.statusTone}>{t.status}</span><small>Mã đặt chỗ <b>{t.booking}</b></small></div>
          <div className="tr-trip-route">
            <div><b>{t.from.code}</b><small>{t.from.city}</small><time>{t.from.time}</time></div>
            <div className="tr-line"><small>{t.duration}</small><i><Plane aria-hidden="true" /></i><small>{t.airline} {t.flight}</small></div>
            <div><b>{t.to.code}</b><small>{t.to.city}</small><time>{t.to.time}</time></div>
          </div>
          {t.note && <p className="tr-trip-note">{t.note}</p>}
        </div>
        <div className="tr-trip-side">
          <small>{t.pax}</small>
          {t.price && <strong>{t.price}</strong>}
          <div>{t.actions.map(a => <Btn key={a.label} href={a.href} primary={a.primary} icon={a.icon}>{a.label}</Btn>)}</div>
        </div>
      </article>
    ))}
  </section>
);

const Addons = ({ title, description, items }) => (
  <section className="tr-card tr-addons">
    <header><h2>{title}</h2>{description && <p>{description}</p>}</header>
    <div className="tr-addon-grid">
      {items.map(item => (
        <div key={item.title} className="tr-addon" data-on={Boolean(item.selected)}>
          <span className="tr-addon-icon"><Icon name={item.icon} /></span>
          <div><b>{item.title}</b><small>{item.text}</small></div>
          <strong>{item.price}</strong>
          <span className="tr-tick">{item.selected && <Check aria-hidden="true" />}</span>
        </div>
      ))}
    </div>
  </section>
);

const Perks = ({ title, items }) => (
  <section className="tr-section">
    {title && <Head title={title} />}
    <div className="tr-perks" style={{ '--n': items.length }}>
      {items.map(item => <div key={item.title} className="tr-perk"><span><Icon name={item.icon} /></span><b>{item.title}</b><p>{item.text}</p></div>)}
    </div>
  </section>
);

// Hotels
const Places = ({ title, link, items }) => (
  <section className="tr-section">
    <Head title={title} link={link} />
    <div className="tr-places">
      {items.map((item, index) => (
        <Link key={item.name} href={item.href} className={`tr-place${item.image ? ' has-photo' : ''}`} data-big={index === 0} data-image={item.image ? undefined : item.tone}>
          {item.image ? <Img image={item.image} alt={item.name} /> : <span className="tr-place-emoji" aria-hidden="true">{item.emoji}</span>}
          <div><h3>{item.name}</h3><small>{item.region}</small><p><span>{item.count}</span><strong>{item.price}</strong></p></div>
        </Link>
      ))}
    </div>
  </section>
);

const Stays = ({ title, link, layout, columns = 4, items, more }) => (
  <section className="tr-section">
    {title && <Head title={title} link={link} />}
    <div className="tr-stays" data-layout={layout} style={{ '--cols': columns }}>
      {items.map(item => (
        <Link key={item.name} href={item.href} className="tr-card tr-stay">
          <div className="tr-stay-art">
            <Art image={item.image} emoji={item.emoji} tone={item.tone} alt={item.name} />
            {item.tag && <span className="tr-flag">{item.tag}</span>}
            <span className="tr-heart" data-on={Boolean(item.favorite)}><Heart aria-hidden="true" /></span>
          </div>
          <div className="tr-stay-body">
            <div className="tr-stay-top"><span className="tr-type">{item.type}</span><Stars value={item.stars} /></div>
            <h3>{item.name}</h3>
            <p className="tr-loc"><MapPin aria-hidden="true" />{item.location}{item.distance && <em>{item.distance}</em>}</p>
            {item.amenities && <ul className="tr-amen">{item.amenities.map(a => <li key={a}>{a}</li>)}</ul>}
            {item.freeCancel && <p className="tr-free"><Check aria-hidden="true" />{item.freeCancel}</p>}
            <div className="tr-score"><b>{item.rating}</b><span>{item.ratingLabel}</span><small>{item.reviews}</small></div>
          </div>
          <div className="tr-stay-price">
            {item.left && <em>{item.left}</em>}
            {item.oldPrice && <span><s>{item.oldPrice}</s>{item.discount && <i>{item.discount}</i>}</span>}
            <strong>{item.price}</strong>
            <small>{item.unit}</small>
            {item.note && <small>{item.note}</small>}
          </div>
        </Link>
      ))}
    </div>
    {more && <div className="tr-loadmore"><span>{more}</span></div>}
  </section>
);

const Gallery = ({ name, type, stars, location, rating, ratingLabel, reviews, tags = [], from, tiles, more, actions = [] }) => (
  <section className="tr-gallery-wrap">
    <header className="tr-prop-head">
      <div>
        <div className="tr-stay-top"><span className="tr-type">{type}</span><Stars value={stars} />{tags.map(tag => <span key={tag} className="tr-pill">{tag}</span>)}</div>
        <h1>{name}</h1>
        <p className="tr-loc"><MapPin aria-hidden="true" />{location}</p>
      </div>
      <div className="tr-prop-right">
        <div className="tr-score big"><b>{rating}</b><span>{ratingLabel}</span><small>{reviews}</small></div>
        <div className="tr-prop-actions">{actions.map(a => <span key={a.label} className="tr-btn"><Icon name={a.icon} />{a.label}</span>)}</div>
      </div>
    </header>
    <div className="tr-mosaic">
      {tiles.map((tile, index) => (
        <div key={index} className={`tr-tile${tile.image ? ' has-photo' : ''}`} data-image={tile.image ? undefined : tile.tone} data-i={index}>
          {tile.image ? <Img image={tile.image} alt={tile.label ?? name} /> : <span aria-hidden="true">{tile.emoji}</span>}
          {tile.label && <small>{tile.label}</small>}
          {index === tiles.length - 1 && <em>{more}</em>}
        </div>
      ))}
      {from && <div className="tr-from"><small>{from.label}</small><strong>{from.price}</strong><small>{from.unit}</small><span className="tr-btn" data-primary="true">{from.cta}</span></div>}
    </div>
  </section>
);

const Amenities = ({ title, items, highlights = [] }) => (
  <section className="tr-card tr-amenities">
    <h2>{title}</h2>
    {highlights.length > 0 && <div className="tr-highlights">{highlights.map(h => <div key={h.title}><span><Icon name={h.icon} /></span><div><b>{h.title}</b><small>{h.text}</small></div></div>)}</div>}
    <ul>{items.map(item => <li key={item.label}><Icon name={item.icon} /><span>{item.label}</span></li>)}</ul>
  </section>
);

const Rooms = ({ title, head, rooms }) => (
  <section className="tr-card tr-rooms">
    <h2>{title}</h2>
    {head && <div className="tr-room-head">{head.map(h => <span key={h}>{h}</span>)}</div>}
    {rooms.map(room => (
      <div key={room.name} className="tr-room">
        <div className="tr-room-info">
          <Art image={room.image} emoji={room.emoji} tone={room.tone} alt={room.name} className="tr-room-art" />
          <div>
            <h3>{room.name}{room.tag && <i>{room.tag}</i>}</h3>
            <small>{room.size} · {room.beds}</small>
            {room.view && <small>{room.view}</small>}
          </div>
        </div>
        <ul className="tr-room-perks">
          {room.perks.map(perk => <li key={perk}><Check aria-hidden="true" />{perk}</li>)}
          <li className="policy" data-ok={Boolean(room.policyOk)}>{room.policyOk ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}{room.policy}</li>
        </ul>
        <div className="tr-room-price">
          {room.left && <em>{room.left}</em>}
          {room.oldPrice && <s>{room.oldPrice}</s>}
          <strong>{room.price}</strong>
          <small>{room.unit}</small>
          {room.sub && <small>{room.sub}</small>}
          <Btn href={room.href} primary>{room.cta}</Btn>
        </div>
      </div>
    ))}
  </section>
);

const Location = ({ title, address, note, image, pin, nearby }) => (
  <section className="tr-card tr-location">
    <div className={`tr-map${image ? ' has-photo' : ''}`} aria-hidden="true">
      {image ? <Img image={image} alt="" /> : <><i className="park" /><i className="water" /><i className="road a" /><i className="road b" /><i className="road c" /></>}
      <span className="tr-pin"><MapPin /></span>
      {image && <small className="tr-attr">© OpenStreetMap contributors</small>}
      {nearby.slice(0, 3).map((item, index) => <span key={item.label} className={`tr-poi p${index}`}><Icon name={item.icon} /></span>)}
    </div>
    <div className="tr-loc-info">
      <h2>{title}</h2>
      <p className="tr-loc"><MapPin aria-hidden="true" />{address}</p>
      <b className="tr-pill">{pin}</b>
      {note && <p className="tr-loc-note">{note}</p>}
      <ul>{nearby.map(item => <li key={item.label}><Icon name={item.icon} /><span>{item.label}</span><em>{item.distance}</em></li>)}</ul>
    </div>
  </section>
);

const Bookings = ({ tabs, items }) => (
  <section className="tr-trips">
    <div className="tr-card tr-trip-tabs"><Tabs items={tabs.items} active={tabs.active} /></div>
    {items.map(item => (
      <article key={item.booking} className="tr-card tr-booking">
        <Link href={item.href} className="tr-booking-art"><Art image={item.image} emoji={item.emoji} tone={item.tone} alt={item.name} /></Link>
        <div className="tr-booking-main">
          <div className="tr-trip-top"><span className="tr-status" data-tone={item.statusTone}>{item.status}</span><small>Mã đặt phòng <b>{item.booking}</b></small></div>
          <h3>{item.name}</h3>
          <p className="tr-loc"><MapPin aria-hidden="true" />{item.location}</p>
          <dl className="tr-dates">
            <div><dt>Nhận phòng</dt><dd>{item.checkIn}</dd></div>
            <div><dt>Trả phòng</dt><dd>{item.checkOut}</dd></div>
            <div><dt>Thời gian</dt><dd>{item.nights}</dd></div>
            <div><dt>Khách</dt><dd>{item.guests}</dd></div>
          </dl>
          <small className="tr-room-name">{item.room}</small>
          {item.note && <p className="tr-trip-note">{item.note}</p>}
        </div>
        <div className="tr-trip-side"><small>Tổng cộng</small><strong>{item.total}</strong><div>{item.actions.map(a => <Btn key={a.label} href={a.href} primary={a.primary} icon={a.icon}>{a.label}</Btn>)}</div></div>
      </article>
    ))}
  </section>
);

const Confirm = ({ title, description, booking, emoji, image, tone, name, location, checkIn, checkOut, nights, details, actions }) => (
  <section className="tr-confirm">
    <div className="tr-confirm-head"><span className="tr-big-check"><Check aria-hidden="true" /></span><h1>{title}</h1><p>{description}</p><b className="tr-ref">{booking}</b></div>
    <div className="tr-card tr-confirm-card">
      <div className="tr-confirm-prop"><Art image={image} emoji={emoji} tone={tone} alt={name} className="tr-room-art" /><div><h3>{name}</h3><p className="tr-loc"><MapPin aria-hidden="true" />{location}</p></div></div>
      <div className="tr-stay-dates">
        <div><small>{checkIn.label}</small><b>{checkIn.date}</b><span>{checkIn.time}</span></div>
        <div className="mid"><span>{nights}</span></div>
        <div className="r"><small>{checkOut.label}</small><b>{checkOut.date}</b><span>{checkOut.time}</span></div>
      </div>
      <dl className="tr-kv">{details.map(d => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>
      {actions.length > 0 && <div className="tr-confirm-actions">{actions.map(a => <Btn key={a.label} href={a.href} primary={a.primary} icon={a.icon}>{a.label}</Btn>)}</div>}
    </div>
  </section>
);

const Recap = ({ emoji, image, tone, name, stars, location, rating, ratingLabel, stay, rows, policy, cta, note }) => (
  <aside className="tr-card tr-recap">
    <div className="tr-recap-prop"><Art image={image} emoji={emoji} tone={tone} alt={name} className="tr-room-art" /><div><Stars value={stars} /><h3>{name}</h3><p className="tr-loc"><MapPin aria-hidden="true" />{location}</p><div className="tr-score"><b>{rating}</b><span>{ratingLabel}</span></div></div></div>
    <dl className="tr-kv">{stay.map(d => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>
    <dl className="tr-rows-sum">{rows.map(r => <div key={r.label} data-strong={Boolean(r.strong)} data-tone={r.tone ?? 'neutral'}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>
    {policy && <div className="tr-policy"><Check aria-hidden="true" /><div><b>{policy.title}</b><p>{policy.text}</p></div></div>}
    <span className="tr-btn big" data-primary="true">{cta}</span>
    {note && <small className="tr-note">{note}</small>}
  </aside>
);

export const travelRenderers = {
  'fl-search': Search, 'ho-search': Search, 'fl-routes': Routes, 'fl-calendar': Calendar, 'fl-results': Results, 'fl-fares': Fares, 'fl-itinerary': Itinerary,
  'fl-seatmap': SeatMap, 'fl-boarding': Boarding, 'fl-trips': Trips, 'fl-addons': Addons, 'fl-perks': Perks,
  'ho-places': Places, 'ho-stays': Stays, 'ho-gallery': Gallery, 'ho-amenities': Amenities, 'ho-rooms': Rooms, 'ho-location': Location, 'ho-bookings': Bookings,
  'ho-confirm': Confirm, 'ho-recap': Recap,
};
