// Static-friendly media renderers. Native links, forms and video remain usable in exported HTML.
import { useEffect, useId } from 'react';
import { ArrowDown, ArrowLeft, ArrowUpRight, Bookmark, MapPin, Play, Ticket } from 'lucide-react';
import { Img, photoSrc } from './pic.jsx';
import '../media-runtime.js';

const page = id => id + '.html';
const amount = value => new Intl.NumberFormat('vi-VN').format(value) + ' ₫';
const seatsOf = row => Array.from({ length: row.count }, (_, index) => index + 1);

function useMediaPreview() {
  useEffect(() => { document.dispatchEvent(new Event('vibe-media-ready')); }, []);
}

function MediaLink({ action, primary = false, icon: Icon = ArrowUpRight }) {
  return <a className="me-button" data-primary={primary || undefined} href={page(action.href)}>
    {action.label}<Icon aria-hidden="true" />
  </a>;
}

function FilmShelf({ title, description, layout = 'wide', action, items, filters, watchlist, pageTitle }) {
  useMediaPreview();
  const Heading = pageTitle ? 'h1' : 'h2';
  return <section className="me-shelf" data-media-kit="" data-me-library="" data-me-watchlist={watchlist || undefined}>
    <header className="me-section-head">
      <div><Heading>{title}</Heading>{description && <p>{description}</p>}</div>
      {action && <MediaLink action={action} />}
    </header>
    {filters && <div className="me-controls">
      <div className="me-filters" aria-label="Lọc thể loại">
        <button type="button" data-me-filter="" aria-pressed="true">Tất cả</button>
        {filters.map(filter => <button key={filter} type="button" data-me-filter={filter} aria-pressed="false">{filter}</button>)}
      </div>
      <label className="me-search"><span>Tìm phim</span><input type="search" placeholder="Nhập tên phim" data-me-search="" /></label>
    </div>}
    <div className="me-grid" data-layout={layout}>
      {items.map(item => <article key={item.id} className="me-film" data-me-film={item.id} data-category={item.category} data-me-initial-saved={item.saved || undefined} hidden={watchlist && !item.saved}>
        <a href={page(item.href)}>
          <div className="me-film-art"><Img image={item.image} />{item.rating && <span>{item.rating}</span>}</div>
          <div className="me-film-copy"><h3>{item.title}</h3><p>{item.meta}</p></div>
        </a>
      </article>)}
    </div>
    <p className="me-empty" data-me-empty="" role="status" hidden>{watchlist ? 'Bạn chưa có phim nào trong danh sách.' : 'Không tìm thấy phim phù hợp.'}</p>
  </section>;
}

function FilmDetail({ id, title, image, synopsis, meta, category, facts, primary, secondary, save, saved = false, playable }) {
  useMediaPreview();
  return <section className="me-detail" data-media-kit="" data-me-library="">
    <Img image={image} className="me-detail-art" loading="eager" />
    <div className="me-detail-copy">
      <p className="me-overline">{category}</p>
      <h1>{title}</h1>
      <p className="me-film-meta">{meta}</p>
      <p className="me-synopsis">{synopsis}</p>
      <div className="me-actions">
        <MediaLink action={primary} primary icon={playable ? Play : ArrowUpRight} />
        {secondary && <MediaLink action={secondary} />}
        {save && <button type="button" className="me-button" data-me-save={id} data-me-initial-saved={saved || undefined} aria-pressed={saved}>
          <Bookmark aria-hidden="true" /><span>{saved ? 'Đã lưu' : 'Lưu phim'}</span>
        </button>}
      </div>
      <dl className="me-facts">{facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
    </div>
  </section>;
}

function FilmPlayer({ title, description, image, clip, captions, back, transcript }) {
  // Inline captions let the native track load from file URLs as well as HTTP.
  const subtitles = captions && 'data:text/vtt;charset=utf-8,' + encodeURIComponent(
    'WEBVTT\n\n' + captions.map(cue => cue.start + ' --> ' + cue.end + '\n' + cue.line).join('\n\n') + '\n',
  );
  return <section className="me-player" data-media-kit="" data-me-library="">
    <header className="me-section-head"><div><h1>{title}</h1><p>{description}</p></div><MediaLink action={back} icon={ArrowLeft} /></header>
    <video aria-label={title} controls playsInline preload="metadata" poster={photoSrc(image)}>
      <source src={photoSrc(clip)} type="video/webm" />
      {subtitles && <track kind="captions" src={subtitles} srcLang="vi" label="Tiếng Việt" default />}
      <a href={photoSrc(clip)} download>Tải trailer mẫu</a>
    </video>
    {transcript && <details className="me-transcript"><summary>Mô tả hình ảnh và âm thanh</summary><p>{transcript}</p></details>}
  </section>;
}

function Showtimes({ title, description, days, checkout, soldOut, pageTitle }) {
  const group = useId();
  const Heading = pageTitle ? 'h1' : 'h2';
  return <section className="me-showtimes" data-media-kit="">
    <header className="me-section-head"><div><Heading>{title}</Heading><p>{description}</p></div></header>
    <div className="me-daylist">
      {days.map((day, index) => <details key={day.date} name={group} open={index === 0}>
        <summary><span>{day.label}</span><small>{day.date}</small><ArrowDown aria-hidden="true" /></summary>
        <ul>{day.shows.map(show => <li key={show.id}>
          <div><strong>{show.title}</strong><small>{show.room} · {show.format}</small></div>
          <a className="me-time" data-sold-out={show.soldOut || undefined} href={page(show.soldOut ? soldOut : checkout) + '?show=' + show.id}>
            <b>{show.time}</b><span>{show.soldOut ? 'Hết vé' : 'Chọn ghế'}</span>
          </a>
        </li>)}</ul>
      </details>)}
    </div>
  </section>;
}

function ShowHeading({ shows, venue }) {
  const show = shows.find(option => !option.soldOut) ?? shows[0];
  return <div className="me-show-heading">
    <p className="me-overline">{venue}</p>
    <h2 data-me-show-field="title">{show.title}</h2>
    <p><span data-me-show-field="date">{show.date}</span> · <span data-me-show-field="time">{show.time}</span></p>
    <p><span data-me-show-field="room">{show.room}</span> · <span data-me-show-field="format">{show.format}</span></p>
  </div>;
}

function SeatMap({ venue, shows, seatRows, prices, next }) {
  useMediaPreview();
  const defaultShow = shows.find(option => !option.soldOut) ?? shows[0];
  return <form className="me-booking" action={page(next)} method="get" data-media-kit="" data-me-seats="" data-me-shows={JSON.stringify(shows)}>
    <input type="hidden" name="show" value={defaultShow.id} readOnly />
    <section className="me-seat-map" aria-label="Sơ đồ phòng chiếu">
      <p className="me-screen">Màn chiếu</p>
      <fieldset>
        <legend className="sr-only">Chọn tối đa 6 ghế</legend>
        {seatRows.map(row => <div key={row.label} className="me-seat-row" role="group" aria-label={'Hàng ' + row.label} style={{ '--seat-count': row.count }}>
          <span aria-hidden="true">{row.label}</span>
          {seatsOf(row).map(number => {
            const seat = row.label + number;
            const unavailable = row.unavailable.includes(number);
            const kind = row.kind === 'plus' ? 'ghế ưu tiên' : 'ghế thường';
            return <label className="me-seat" key={seat} data-kind={row.kind}>
              <input name="seat" value={seat} type="checkbox" data-price={prices[row.kind]} disabled={unavailable}
                aria-label={seat + ', ' + kind + (unavailable ? ', đã đặt' : ', ' + amount(prices[row.kind]))} />
              <span aria-hidden="true">{number}</span>
            </label>;
          })}
        </div>)}
      </fieldset>
      <ul className="me-legend" aria-label="Chú thích ghế">
        <li data-kind="standard">Ghế thường · {amount(prices.standard)}</li>
        <li data-kind="plus">Ghế ưu tiên · {amount(prices.plus)}</li>
        <li data-kind="selected">Đang chọn</li><li data-kind="unavailable">Đã đặt</li>
      </ul>
    </section>
    <aside className="me-order">
      <ShowHeading shows={shows} venue={venue} />
      <div className="me-total">
        <p><span>Ghế đã chọn</span><output data-me-picked="" aria-live="polite">Chưa chọn</output></p>
        <p><strong>Tạm tính</strong><output data-me-total="" aria-live="polite">{amount(0)}</output></p>
      </div>
      <p data-me-seat-status="" className="me-booking-note" role="status">Chọn tối đa 6 ghế.</p>
      <button className="me-button" data-primary="true" type="submit">Xem vé mẫu<Ticket aria-hidden="true" /></button>
    </aside>
  </form>;
}

function TicketPreview({ venue, shows, seatRows, prices, sampleSeats, image, back }) {
  useMediaPreview();
  const availableSeats = Object.fromEntries(seatRows.flatMap(row => seatsOf(row).filter(number => !row.unavailable.includes(number)).map(number => [row.label + number, prices[row.kind]])));
  const subtotal = sampleSeats.reduce((total, seat) => total + (availableSeats[seat] ?? 0), 0);
  return <section className="me-ticket" data-media-kit="" data-me-ticket="" data-me-shows={JSON.stringify(shows)} data-me-seat-prices={JSON.stringify(availableSeats)}>
    <Img image={image} />
    <div className="me-ticket-copy">
      <ShowHeading venue={venue} shows={shows} />
      <dl>
        <div><dt>Ghế</dt><dd data-me-picked="">{sampleSeats.join(', ')}</dd></div>
        <div><dt>Tạm tính</dt><dd data-me-total="">{amount(subtotal)}</dd></div>
      </dl>
      <p className="me-booking-note" data-me-ticket-note="">Vé minh họa. Không phát sinh đặt chỗ hay thanh toán.</p>
      <MediaLink action={back} icon={ArrowLeft} />
    </div>
  </section>;
}

function Venue({ title, address, description, image, amenities, action }) {
  return <section className="me-venue">
    <Img image={image} />
    <div className="me-venue-copy">
      <p className="me-address"><MapPin aria-hidden="true" />{address}</p>
      <h1>{title}</h1><p>{description}</p>
      <dl>{amenities.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.description}</dd></div>)}</dl>
      <MediaLink action={action} primary icon={Ticket} />
    </div>
  </section>;
}

function CinemaFilms({ title, description, checkout, soldOut, items }) {
  return <section className="cn-films">
    <header className="me-section-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div></header>
    <div className="cn-film-list">
      {items.map(film => <article key={film.title} className="cn-film">
        <div className="cn-film-poster"><Img image={film.image} alt={film.title} />{film.tag && <span>{film.tag}</span>}</div>
        <div className="cn-film-copy">
          <h3>{film.title}</h3>
          <p className="cn-film-meta">{film.meta}</p>
          <p className="cn-film-synopsis">{film.synopsis}</p>
          {film.credit && <p className="cn-film-credit">{film.credit}</p>}
          <p className="cn-film-day">{film.day}</p>
          <ul className="cn-film-times">{film.shows.map(show => <li key={show.id}>
            <a className="me-time" data-sold-out={show.soldOut || undefined} href={page(show.soldOut ? soldOut : checkout) + '?show=' + show.id}>
              <b>{show.time}</b><span>{show.soldOut ? 'Hết vé' : 'Chọn ghế'}</span>
            </a>
          </li>)}</ul>
        </div>
      </article>)}
    </div>
  </section>;
}

function CinemaPrices({ title, description, groups, note }) {
  return <section className="cn-prices">
    <header className="me-section-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div></header>
    <div className="cn-price-groups">
      {groups.map(group => <div key={group.title}>
        <h3>{group.title}</h3>
        <dl>{group.rows.map(row => <div key={row.label}><dt>{row.label}{row.note && <small>{row.note}</small>}</dt><dd>{row.price}</dd></div>)}</dl>
      </div>)}
    </div>
    {note && <p className="cn-price-note">{note}</p>}
  </section>;
}

export const mediaRenderers = {
  'me-shelf': FilmShelf,
  'me-detail': FilmDetail,
  'me-player': FilmPlayer,
  'me-showtimes': Showtimes,
  'me-seats': SeatMap,
  'me-ticket': TicketPreview,
  'me-venue': Venue,
  'cn-films': CinemaFilms,
  'cn-prices': CinemaPrices,
};
