// Marketplace blocks (see market.mjs). Pictures are emoji on tinted gradients; `href` is a screen id of the same kit.
import { Img as PicImg } from './pic.jsx';
import { FxBackdrop } from './fx.jsx';

// Storefront pictures load eagerly: the grids are small WebPs and lazy tiles stay blank in full-page captures.
const Img = props => <PicImg loading="eager" decoding="sync" {...props} />;
import { Check, ChevronRight, Heart, MapPin, Minus, Plus, Search, ShoppingCart, Star, Truck, Zap, icons } from 'lucide-react';

const Icon = ({ name }) => { const Component = icons[name]; return Component ? <Component aria-hidden="true" /> : null; };
const link = href => (href ? { href: `${href}.html` } : {});
const Link = ({ href, className, children, ...rest }) => (href ? <a className={className} {...link(href)} {...rest}>{children}</a> : <div className={className} {...rest}>{children}</div>);

export const Art = ({ emoji, image, tone = 'accent', className = '', alt = '' }) => (image
  ? <div className={`mk-art pic ${className}`}><Img image={image} alt={alt} /></div>
  : <div data-image={tone} className={`mk-art ${className}`}>{emoji && <span aria-hidden="true">{emoji}</span>}</div>
);

const Stars = ({ value }) => (
  <span className="mk-stars" aria-label={`${value} / 5`}>
    {[1, 2, 3, 4, 5].map(n => <Star key={n} aria-hidden="true" data-on={n <= Math.round(value)} />)}
  </span>
);

const Price = ({ value, big }) => <span className="mk-price" data-big={Boolean(big)}>{value}<small>₫</small></span>;
const priceNumber = value => value.replace(/[₫đ\s]/g, '');

export const Carousel = ({ slides, side = [] }) => (
  <div className="mk-carousel">
    <div className="mk-slides">
      {slides.slice(0, 1).map(slide => (
        <Link key={slide.title} href={slide.href} className={`mk-slide ${slide.image ? 'has-photo mk-on-photo' : ''}`} data-image={slide.image ? undefined : slide.tone}>
          {slide.image && <Img image={slide.image} alt="" />}
          {slide.effect && <FxBackdrop {...slide.effect} className="mk-slide-fx" />}
          <div className="mk-slide-text">
            {slide.eyebrow && <em>{slide.eyebrow}</em>}
            <h2>{slide.title}</h2>
            {slide.description && <p>{slide.description}</p>}
            {slide.cta && <span className="mk-cta">{slide.cta}<ChevronRight aria-hidden="true" /></span>}
          </div>
          {!slide.image && <span className="mk-slide-art" aria-hidden="true">{slide.emoji}</span>}
        </Link>
      ))}
      {slides.length > 1 && <div className="mk-dots" aria-hidden="true">{slides.map((slide, index) => <i key={slide.title} data-on={index === 0} />)}</div>}
    </div>
    <div className="mk-side">
      {side.map(item => (
        <Link key={item.title} href={item.href} className={`mk-side-item ${item.image ? 'has-photo mk-on-photo' : ''}`} data-image={item.image ? undefined : item.tone}>
          {item.image && <Img image={item.image} alt="" />}
          <div><b>{item.title}</b>{item.subtitle && <small>{item.subtitle}</small>}</div>
          {!item.image && <span aria-hidden="true">{item.emoji}</span>}
        </Link>
      ))}
    </div>
  </div>
);

export const CategoryGrid = ({ title, items }) => (
  <section className="mk-card mk-categories">
    <h2 className="mk-section-title">{title}</h2>
    <div className="mk-category-grid">
      {items.map(item => (
        <Link key={item.label} href={item.href} className="mk-category">
          {item.image
            ? <span className="mk-cat-photo has-photo"><Img image={item.image} alt="" /></span>
            : <span data-image={item.tone ?? 'accent'}>{item.emoji}</span>}
          <b>{item.label}</b>
        </Link>
      ))}
    </div>
  </section>
);

export const FlashSale = ({ title, endsIn, link: more, items }) => (
  <section className="mk-flash">
    <header>
      <h2><span><Zap aria-hidden="true" /></span>{title}</h2>
      <div className="mk-countdown" aria-label="Kết thúc sau"><b>{endsIn.h}</b><i>:</i><b>{endsIn.m}</b><i>:</i><b>{endsIn.s}</b></div>
      {more && <span className="mk-more">{more}<ChevronRight aria-hidden="true" /></span>}
    </header>
    <div className="mk-flash-row" style={{ '--n': items.length }}>
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="mk-flash-item">
          <div className="mk-art-wrap"><Art emoji={item.emoji} image={item.image} tone={item.tone} alt={item.name} /><span className="mk-discount">{item.discount}</span></div>
          <div className="mk-flash-price"><Price value={item.price} />{item.oldPrice && <s>{item.oldPrice}₫</s>}</div>
          <div className="mk-sold" data-hot={item.sold / item.total > 0.8}><i style={{ width: `${Math.min(100, (item.sold / item.total) * 100)}%` }} /></div>
          <small className="mk-sold-text">{item.sold / item.total > 0.8 ? 'Sắp hết hàng' : `Đã bán ${item.sold}/${item.total}`}</small>
        </Link>
      ))}
    </div>
  </section>
);
export const MarketProducts = ({ title, link: more, columns, items, more: loadMore, sort }) => (
  <section className="mk-products">
    {title && <header className="mk-products-head"><h2>{title}</h2>{more && <span className="mk-more">{more}<ChevronRight aria-hidden="true" /></span>}</header>}
    {sort && <Sortbar {...sort} />}
    <div className="mk-grid" style={{ '--cols': columns }}>
      {items.map((item, index) => (
        <Link key={index} href={item.href} className="mk-product">
          <div className="mk-art-wrap">
            <Art emoji={item.emoji} image={item.image} tone={item.tone} alt={item.name} />
            {item.discount && <span className="mk-discount">{item.discount}</span>}
            <span className="mk-heart" aria-hidden="true"><Heart /></span>
          </div>
          <div className="mk-product-body">
            <div className="mk-badges">
              {item.mall && <span className="mk-official">Chính hãng</span>}
              {item.favorite && <span className="mk-pick">Chọn lọc</span>}
              {item.tags && item.tags.map(tag => <span key={tag} className="mk-chip">{tag}</span>)}
            </div>
            <h3>{item.name}</h3>
            <div className="mk-product-price"><Price value={item.price} />{item.oldPrice && <s>{item.oldPrice}₫</s>}</div>
            <div className="mk-product-foot">
              {item.rating !== undefined && <span className="mk-rating"><Star aria-hidden="true" />{item.rating}</span>}
              {item.sold && <span>{item.sold}</span>}
            </div>
            {item.location && <small className="mk-location"><MapPin aria-hidden="true" />{item.location}</small>}
          </div>
        </Link>
      ))}
    </div>
    {loadMore && <div className="mk-loadmore"><span>{loadMore}</span></div>}
  </section>
);
export const Vouchers = ({ title, items }) => (
  <section className="mk-card mk-vouchers">
    {title && <h2 className="mk-section-title">{title}</h2>}
    <div className="mk-voucher-row">
      {items.map(item => (
        <div key={item.value + item.condition} className="mk-voucher">
          <div className="mk-voucher-side"><b>{item.tag ?? 'VOUCHER'}</b></div>
          <div className="mk-voucher-body"><strong>{item.value}</strong><small>{item.condition}</small><em>{item.expires}</em></div>
          <span className="mk-voucher-action">{item.action}</span>
        </div>
      ))}
    </div>
  </section>
);

export const ShopCard = ({ name, emoji, image, status, mall, stats, actions, href }) => (
  <section className="mk-card mk-shop">
    <Link href={href} className="mk-shop-id">
      {image
        ? <span className="mk-shop-avatar has-photo"><Img image={image} alt={name} /></span>
        : <span data-image="accent" className="mk-shop-avatar">{emoji}</span>}
      <div><h3>{name}{mall && <i>Chính hãng</i>}</h3><small>{status}</small></div>
    </Link>
    <div className="mk-shop-actions">{actions.map(action => <span key={action.label} className="mk-btn" data-primary={Boolean(action.primary)}>{action.icon && <Icon name={action.icon} />}{action.label}</span>)}</div>
    <dl className="mk-shop-stats">{stats.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl>
  </section>
);

export const Reviews = ({ title, rating, stars, filters, items }) => (
  <section className="mk-card mk-reviews">
    <h2 className="mk-section-title">{title}</h2>
    <div className="mk-review-summary">
      <div className="mk-review-score"><b>{rating}</b><small>trên 5</small><Stars value={stars} /></div>
      <div className="mk-review-filters">{filters.map(filter => <span key={filter.label} data-active={Boolean(filter.active)}>{filter.label}</span>)}</div>
    </div>
    <ul className="mk-review-list">
      {items.map(item => (
        <li key={item.user + item.date}>
          <span className="mk-avatar">{[...item.user][0]}</span>
          <div>
            <b>{item.user}</b>
            <Stars value={item.stars} />
            <small>{item.date}{item.variant && ` · ${item.variant}`}</small>
            <p>{item.text}</p>
            {item.likes && <span className="mk-like"><Heart aria-hidden="true" />{item.likes}</span>}
          </div>
        </li>
      ))}
    </ul>
  </section>
);

const Qty = ({ value }) => <span className="mk-qty"><Minus aria-hidden="true" /><b>{value}</b><Plus aria-hidden="true" /></span>;
const Checkbox = ({ on }) => <span className="mk-check" data-on={Boolean(on)}>{on && <Check aria-hidden="true" />}</span>;

export const CartGroups = ({ groups, bar }) => (
  <div className="mk-cart-wrap">
    <div className="mk-cart-list">
      {groups.map(group => (
        <section key={group.shop} className="mk-card mk-cart-group">
          <header><Checkbox on /><b>{group.shop}</b>{group.favorite && <i className="mk-pick">Chọn lọc</i>}</header>
          {group.lines.map(line => (
            <div key={line.name + (line.variant ?? '')} className="mk-cart-line">
              <Checkbox on />
              <Art emoji={line.emoji} image={line.image} tone={line.tone} className="mk-thumb" alt={line.name} />
              <div className="mk-line-name"><b>{line.name}</b>{line.variant && <small>{line.variant}</small>}<Qty value={line.qty} /></div>
              <div className="mk-line-price"><b>₫{priceNumber(line.total ?? line.price)}</b>{line.oldPrice && <s>{line.oldPrice}₫</s>}<span className="mk-delete">Xóa</span></div>
            </div>
          ))}
          {group.voucher && <footer><Truck aria-hidden="true" /><span>{group.voucher}</span></footer>}
        </section>
      ))}
    </div>
    <aside className="mk-card mk-cart-summary">
      <h2>Tóm tắt đơn hàng</h2>
      <div className="mk-coupon"><span>Nhập mã giảm giá</span><b>Áp dụng</b></div>
      <dl>
        <div><dt>{bar.selected}</dt><dd>{bar.total}</dd></div>
        {bar.saved && <div className="save"><dt>Bạn tiết kiệm</dt><dd>{bar.saved}</dd></div>}
        <div><dt>Phí giao hàng</dt><dd>Tính ở bước sau</dd></div>
      </dl>
      <div className="mk-summary-total"><span>Tạm tính</span><b>{bar.total}</b></div>
      <span className="mk-buy">{bar.cta}</span>
    </aside>
  </div>
);
export const OrderCards = ({ orders, tabs, search }) => (
  <div className="mk-orders">
    {tabs && <div className="mk-card mk-order-tabs">{tabs.items.map((item, index) => <span key={item} data-active={index === tabs.active}>{item}</span>)}</div>}
    {search && <div className="mk-card mk-order-search"><Search aria-hidden="true" /><span>{search}</span></div>}
    {orders.map((order, index) => (
      <section key={index} className="mk-card mk-order">
        <header>
          <span className="mk-order-shop">{order.favorite && <i className="mk-pick">Chọn lọc</i>}<b>{order.shop}</b></span>
          <span className="mk-order-status" data-tone={order.statusTone}>{order.status}</span>
        </header>
        {order.lines.map(line => (
          <Link key={line.name} href={line.href} className="mk-order-line">
            <Art emoji={line.emoji} image={line.image} tone={line.tone} className="mk-thumb" alt={line.name} />
            <div><b>{line.name}</b>{line.variant && <small>{line.variant}</small>}<small>x{line.qty}</small></div>
            <span className="mk-unit">{line.oldPrice && <s>{line.oldPrice}</s>}<Price value={line.price} /></span>
          </Link>
        ))}
        <footer>
          <div className="mk-order-total"><span>Thành tiền:</span><b>{order.total}</b></div>
          {order.caption && <small>{order.caption}</small>}
          <div className="mk-order-actions">{order.actions.map(action => <Link key={action.label} href={action.href} className="mk-btn" data-primary={Boolean(action.primary)}>{action.label}</Link>)}</div>
        </footer>
      </section>
    ))}
  </div>
);

export const Tracking = ({ title, steps }) => (
  <section className="mk-card mk-tracking">
    {title && <h2 className="mk-section-title">{title}</h2>}
    <ol>
      {steps.map(step => (
        <li key={step.title + step.time} data-done={Boolean(step.done)} data-current={Boolean(step.current)}>
          <span className="mk-dot">{step.done && <Check aria-hidden="true" />}</span>
          <div><b>{step.title}</b>{step.note && <p>{step.note}</p>}</div>
          <time>{step.time}</time>
        </li>
      ))}
    </ol>
  </section>
);

export const Address = ({ title, name, phone, address, tag, change }) => (
  <section className="mk-card mk-address">
    <h2><MapPin aria-hidden="true" />{title}</h2>
    <div><b>{name} {phone}</b><span>{address}</span>{tag && <i>{tag}</i>}{change && <span className="mk-link-blue">{change}</span>}</div>
  </section>
);

export const Payment = ({ title, items }) => (
  <section className="mk-card mk-payment">
    <h2 className="mk-section-title">{title}</h2>
    <ul>
      {items.map(item => (
        <li key={item.label} data-selected={Boolean(item.selected)}>
          <span className="mk-radio" data-on={Boolean(item.selected)} />
          <span className="mk-pay-icon">{item.image ? <Img image={item.image} alt="" /> : item.icon ? <Icon name={item.icon} /> : item.emoji}</span>
          <div><b>{item.label}</b>{item.hint && <small>{item.hint}</small>}</div>
        </li>
      ))}
    </ul>
  </section>
);

export const AccountMenu = ({ user, items }) => (
  <aside className="mk-account">
    <div className="mk-account-user">{user.image
      ? <span className="mk-account-avatar has-photo"><Img image={user.image} alt={user.name} /></span>
      : <span data-image="accent">{user.emoji}</span>}<div><b>{user.name}</b><small>{user.sub}</small></div></div>
    <nav>{items.map(item => (
      <Link key={item.label} href={item.href} className="mk-account-item" data-active={Boolean(item.active)}>
        <Icon name={item.icon} /><span>{item.label}</span>{item.badge && <em>{item.badge}</em>}
      </Link>
    ))}</nav>
  </aside>
);

export const Sortbar = ({ label, items, active, page }) => (
  <div className="mk-card mk-sortbar">
    <span>{label}</span>
    {items.map((item, index) => <span key={item} className="mk-sort" data-active={index === active}>{item}</span>)}
    {page && <span className="mk-page-no">{page}</span>}
  </div>
);

export const Crumbs = ({ items }) => (
  <nav className="mk-crumbs" aria-label="breadcrumb">
    {items.map((item, index) => <span key={item}>{item}{index < items.length - 1 && <ChevronRight aria-hidden="true" />}</span>)}
  </nav>
);

export const ProductPage = ({ name, favorite, mall, rating, ratingCount, sold, emoji, image, gallery = [], tone, price, oldPrice, discount, vouchers = [], shipping, options = [], stock, primary, secondary, perks = [], specs = [], description = [] }) => (
  <section className="mk-card mk-pdp">
    <div className="mk-gallery">
      <Art emoji={emoji} image={image} tone={tone} className="mk-gallery-main" alt={name} />
      <div className="mk-gallery-thumbs">{(image ? [image, ...gallery] : [0, 1, 2, 3, 4]).map((thumb, n) => <Art key={n} emoji={emoji} image={image ? thumb : undefined} tone={tone} className={`mk-gallery-thumb ${n === 0 ? 'on' : ''}`} />)}</div>
      <div className="mk-share"><span>Chia sẻ</span><i>f</i><i>m</i><i>p</i><span className="mk-like"><Heart aria-hidden="true" />Đã lưu (2,4k)</span></div>
    </div>
    <div className="mk-pdp-info">
      <h1>{favorite && <i className="mk-pick">Chọn lọc</i>}{mall && <i className="mk-official">Chính hãng</i>}{name}</h1>
      <div className="mk-pdp-meta"><span className="mk-score"><b>{rating}</b><Stars value={Number.parseFloat(rating.replace(',', '.'))} /></span><span><b>{ratingCount}</b> Đánh giá</span><span><b>{sold}</b> Đã bán</span></div>
      <div className="mk-pricebox"><Price value={price} big />{oldPrice && <s>{oldPrice}</s>}{discount && <span className="mk-discount solid">{discount}</span>}</div>
      <dl className="mk-pdp-rows">
        {vouchers.length > 0 && <div><dt>Mã giảm giá</dt><dd className="mk-voucher-tags">{vouchers.map(v => <span key={v}>{v}</span>)}</dd></div>}
        {shipping && <div><dt>Vận chuyển</dt><dd><span className="mk-ship-line">Nhận từ {shipping.eta}, phí giao {shipping.fee}</span><small>Giao đến {shipping.to}</small></dd></div>}
        {options.map(option => (
          <div key={option.label}><dt>{option.label}</dt><dd className="mk-options">{option.values.map((value, index) => <span key={value} data-active={index === option.selected}>{value}</span>)}</dd></div>
        ))}
        <div><dt>Số lượng</dt><dd className="mk-qty-row"><Qty value={1} /><small>{stock}</small></dd></div>
      </dl>
      <div className="mk-buy-row"><span className="mk-btn big" data-ghost="true"><ShoppingCart aria-hidden="true" />{primary}</span><span className="mk-btn big" data-primary="true">{secondary}</span></div>
      {perks.length > 0 && <ul className="mk-perks">{perks.map(perk => <li key={perk}><Check aria-hidden="true" />{perk}</li>)}</ul>}
      {specs.length > 0 && <dl className="mk-specs">{specs.map(spec => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}</dl>}
      {description.length > 0 && <div className="mk-description">{description.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>}
    </div>
  </section>
);

export const marketRenderers = {
  carousel: Carousel, 'category-grid': CategoryGrid, 'flash-sale': FlashSale, 'market-products': MarketProducts, vouchers: Vouchers,
  'shop-card': ShopCard, reviews: Reviews, 'cart-groups': CartGroups, 'order-cards': OrderCards, tracking: Tracking, address: Address,
  payment: Payment, 'account-menu': AccountMenu, sortbar: Sortbar, crumbs: Crumbs, 'product-page': ProductPage,
};
export { Search };
