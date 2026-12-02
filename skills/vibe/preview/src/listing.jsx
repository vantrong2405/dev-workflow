// Listing block renderers. Links and forms work on static offline pages.
import { ArrowLeft, ArrowRight, ArrowUpRight, CircleCheck, icons } from "lucide-react";
import { FxBackdrop } from "./fx.jsx";
import { Img } from "./pic.jsx";
import { ModelViewer } from "./model-viewer.jsx";

const Icon = ({ name }) => {
  const Component = icons[name];
  return Component ? <Component aria-hidden="true" /> : null;
};

const Action = ({ action, className = "lst-link" }) => (
  <a className={className} href={`${action.href}.html`}>
    {action.label}
    <ArrowUpRight aria-hidden="true" />
  </a>
);

const PropertyCover = ({ title, description, image, caption, primary, secondary }) => (
  <section className="lst-property-cover">
    <Img image={image} alt="" loading="eager" />
    <div className="lst-property-intro">
      <h1>{title}</h1>
      <p>{description}</p>
      <div>
        <Action action={primary} className="lst-button" />
        {secondary && <Action action={secondary} />}
      </div>
    </div>
    <Action action={caption} className="lst-property-caption" />
  </section>
);

const Facts = ({ items }) => (
  <dl className="lst-facts">
    {items.map(({ label, value, icon }) => (
      <div key={label}>
        <dt>{icon && <Icon name={icon} />}{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

const Collections = ({ title, style, items }) => (
  <section className="lst-collections" data-listing={style}>
    <h2>{title}</h2>
    <ul>
      {items.map(({ label, description, icon, href }) => (
        <li key={label}>
          <a href={`${href}.html`}>
            <span className="lst-collection-icon"><Icon name={icon} /></span>
            <span><strong>{label}</strong><small>{description}</small></span>
            <ArrowUpRight aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  </section>
);

const ListingCard = ({ item, style }) => (
  <article className="lst-result" data-listing={style}>
    <div className="lst-result-image">
      <Img image={item.image} loading="eager" />
      <span className="lst-tag">{item.tag}</span>
    </div>
    <div className="lst-result-copy">
      <h3><a href={`${item.href}.html`}>{item.title}<ArrowUpRight aria-hidden="true" /></a></h3>
      <p>{item.subtitle}</p>
      <Facts items={item.facts} />
      <strong className="lst-price">{item.price}</strong>
    </div>
  </article>
);

const Inventory = ({ title, description, lead, featured, style, action, items }) => {
  const Heading = lead ? "h1" : "h2";
  return (
    <section className="lst-inventory" data-listing={style} data-featured={featured || undefined}>
      <header className="lst-section-head">
        <div><Heading>{title}</Heading>{description && <p>{description}</p>}</div>
        {action && <Action action={action} />}
      </header>
      <div className="lst-results">{items.map(item => <ListingCard key={item.href} item={item} style={style} />)}</div>
    </section>
  );
};

const ListingDetail = ({ style, title, subtitle, tag, image, gallery, effect, viewer, price, description, facts, primary, back }) => {
  const hasModel = Boolean(effect || viewer);
  const identity = (
    <>
      <span className="lst-tag">{tag}</span>
      <h1>{title}</h1>
      <p className="lst-subtitle">{subtitle}</p>
      <p className="lst-price">{price}</p>
    </>
  );
  return (
    <article className="lst-detail" data-listing={style}>
      <a className="lst-link lst-back" href={`${back.href}.html`}><ArrowLeft aria-hidden="true" />{back.label}</a>
      <div className="lst-detail-layout" data-model={hasModel || undefined}>
        {hasModel && <header className="lst-model-heading">{identity}</header>}
        <div className="lst-gallery">
          {hasModel ? (
            <div className="lst-model-media">
              <Img image={image} alt={title} loading="eager" />
              {viewer ? <>
                {effect && <FxBackdrop {...effect} className="lst-model-view" />}
                <ModelViewer viewer={viewer} placement="preview" />
              </> : (
                <details open>
                  <summary><span>Xem ảnh</span><span>Xem mô hình 3D</span></summary>
                  <FxBackdrop {...effect} className="lst-model-view" />
                </details>
              )}
            </div>
          ) : <Img image={image} alt={title} loading="eager" />}
          {gallery && (
            <div className="lst-gallery-strip">
              {gallery.map(({ image, caption }) => <figure key={image}><Img image={image} /><figcaption>{caption}</figcaption></figure>)}
            </div>
          )}
        </div>
        <div className="lst-detail-copy">
          {!hasModel && identity}
          <p className="lst-detail-description">{description}</p>
          <Facts items={facts} />
          <Action action={primary} className="lst-button" />
        </div>
      </div>
    </article>
  );
};

const Compare = ({ title, description, rows, items }) => (
  <section className="lst-compare" data-listing="vehicle">
    <header className="lst-section-head"><div><h1>{title}</h1>{description && <p>{description}</p>}</div></header>
    <div className="lst-table-scroll" tabIndex={0} role="region" aria-label={title}>
      <table>
        <thead><tr><th scope="col">Thông số</th>{items.map(item => <th key={item.href} scope="col"><Action action={item} /></th>)}</tr></thead>
        <tbody>{rows.map(({ label, values }) => <tr key={label}><th scope="row">{label}</th>{values.map((value, index) => <td key={items[index].href}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </section>
);

const Visit = ({ style, title, description, contextTitle, image, locations, slots, submit }) => (
  <section className="lst-visit" data-listing={style}>
    <header className="lst-section-head"><div><h1>{title}</h1><p>{description}</p></div></header>
    <div className="lst-visit-layout">
      <form className="lst-form" action={`${submit.href}.html`} method="get">
        <label>{contextTitle}<select required>{locations.map(location => <option key={location}>{location}</option>)}</select></label>
        <label>Khung giờ<select required>{slots.map(slot => <option key={slot}>{slot}</option>)}</select></label>
        <label>Họ và tên<input required type="text" placeholder="Nguyễn Minh Anh" autoComplete="name" /></label>
        <label>Số điện thoại<input required type="tel" placeholder="09…" autoComplete="tel" /></label>
        <button className="lst-button" type="submit">{submit.label}<ArrowRight aria-hidden="true" /></button>
      </form>
      <Img className="lst-visit-image" image={image} alt="" />
    </div>
  </section>
);

const Booking = ({ style, status, title, subtitle, image, rows, notes = [], note, actions }) => (
  <section className="lst-booking" data-listing={style}>
    <Img className="lst-booking-image" image={image} alt={title} loading="eager" />
    <div className="lst-booking-copy">
      <p className="lst-booking-status"><CircleCheck aria-hidden="true" />{status}</p>
      <h1>{title}</h1>
      {subtitle && <p className="lst-subtitle">{subtitle}</p>}
      <dl className="lst-booking-rows">{rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
      {notes.length > 0 && <ol className="lst-booking-notes">{notes.map(item => <li key={item}>{item}</li>)}</ol>}
      <div className="lst-booking-actions">{actions.map((item, index) => <Action key={item.href} action={item} className={index === 0 ? "lst-button" : "lst-link"} />)}</div>
      {note && <small className="lst-booking-note">{note}</small>}
    </div>
  </section>
);

const Status = ({ title, description, icon, action }) => (
  <section className="lst-status">
    <div className="lst-status-icon"><Icon name={icon} /></div>
    <h1>{title}</h1>
    <p>{description}</p>
    <Action action={action} className="lst-button" />
  </section>
);

export const listingRenderers = {
  "lst-property-cover": PropertyCover,
  "lst-collections": Collections,
  "lst-inventory": Inventory,
  "lst-detail": ListingDetail,
  "lst-compare": Compare,
  "lst-visit": Visit,
  "lst-booking": Booking,
  "lst-status": Status,
};
