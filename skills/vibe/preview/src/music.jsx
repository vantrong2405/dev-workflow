import { ArrowLeft, ArrowRight, Bookmark, Headphones, Play } from 'lucide-react';
import { Img } from './pic.jsx';

function MusicLink({ href, label, icon: Icon = ArrowRight, primary = false }) {
  return <a className="mu-link" data-primary={primary} href={href + '.html'}>{label}<Icon aria-hidden="true" /></a>;
}

function Cover({ image, className = '' }) {
  return <div className={`mu-cover ${className}`}><Img image={image} /></div>;
}

function Collection({ title, description, action, items, layout }) {
  return (
    <section className="mu-section">
      <header className="mu-section-head">
        <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
        {action && <MusicLink {...action} />}
      </header>
      <div className="mu-collection" data-layout={layout}>
        {items.map(({ title, detail, image, genre, href }) => {
          const content = (
            <>
              <div className="mu-card-art">
                <Cover image={image} />
                <span className="mu-genre">{genre}</span>
                {href && <span className="mu-card-play"><Play aria-hidden="true" /></span>}
              </div>
              <div className="mu-card-copy"><h3>{title}</h3><p>{detail}</p></div>
            </>
          );
          return href
            ? <a className="mu-card" key={title} href={href + '.html'}>{content}</a>
            : <article className="mu-card" key={title}>{content}</article>;
        })}
      </div>
    </section>
  );
}

function Record({ title, eyebrow, artist, description, image, meta, action }) {
  return (
    <section className="mu-record">
      <Cover image={image} />
      <div className="mu-record-copy">
        <p className="mu-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="mu-credit">{artist}</p>
        <p>{description}</p>
        <p className="mu-record-meta">{meta}</p>
        <MusicLink {...action} icon={Play} primary />
      </div>
    </section>
  );
}

function Tracks({ title, items }) {
  return (
    <section className="mu-section">
      <header className="mu-section-head"><h2>{title}</h2></header>
      <ol className="mu-tracks">
        {items.map(({ title, artist, duration, image, href }) => {
          const content = <><Cover image={image} /><div><strong>{title}</strong><small>{artist}</small></div><time>{duration}</time>{href && <Play aria-hidden="true" />}</>;
          return <li key={title}>{href ? <a href={href + '.html'}>{content}</a> : <div>{content}</div>}</li>;
        })}
      </ol>
    </section>
  );
}

// An original eight-second demo loop written as a small PCM WAV. The data URL stays
// playable in an exported file without a server or licensed music assets.
function previewAudio() {
  const rate = 11025;
  const length = rate * 8;
  const wav = new Uint8Array(44 + length);
  const header = new DataView(wav.buffer);
  const tag = (offset, value) => [...value].forEach((letter, index) => {
    wav[offset + index] = letter.charCodeAt(0);
  });
  tag(0, 'RIFF');
  header.setUint32(4, 36 + length, true);
  tag(8, 'WAVEfmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate, true);
  header.setUint16(32, 1, true);
  header.setUint16(34, 8, true);
  tag(36, 'data');
  header.setUint32(40, length, true);

  const chords = [[48, 55, 63, 67], [44, 55, 60, 63], [51, 55, 62, 65], [46, 53, 60, 65]];
  const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
  const notes = chords.flatMap(chord => pattern.map(index => 440 * 2 ** ((chord[index] - 69) / 12)));
  const beat = rate / 4;
  for (let i = 0; i < length; i++) {
    const step = Math.floor(i / beat);
    const offset = (i / beat - step) / 4;
    const ring = Math.min(offset * 140, 1) * Math.exp(-offset * 6.5);
    const phase = 2 * Math.PI * notes[step] * offset;
    const bell = Math.sin(phase) * 0.74 + Math.sin(phase * 2) * 0.19 + Math.sin(phase * 3) * 0.07;
    const tail = Math.min(i / (rate / 12), 1, (length - i) / (rate / 3));
    wav[44 + i] = Math.round(128 + 46 * bell * ring * tail);
  }

  let bytes = '';
  for (let start = 0; start < wav.length; start += 8192) {
    bytes += String.fromCharCode(...wav.subarray(start, start + 8192));
  }
  return `data:audio/wav;base64,${btoa(bytes)}`;
}

function Player({ title, artist, description, image, back }) {
  return (
    <section className="mu-player">
      <Cover image={image} />
      <div className="mu-player-copy">
        <p className="mu-eyebrow"><Headphones aria-hidden="true" />Đang nghe thử</p>
        <h1>{title}</h1>
        <p className="mu-credit">{artist}</p>
        <p>{description}</p>
        <audio controls preload="metadata" src={previewAudio()} aria-label="Bản nghe thử 8 giây" />
        <MusicLink {...back} icon={ArrowLeft} />
      </div>
    </section>
  );
}

function Empty({ title, description, action }) {
  return (
    <section className="mu-empty">
      <span><Bookmark aria-hidden="true" /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      <MusicLink {...action} primary />
    </section>
  );
}

export const musicRenderers = {
  'mu-collection': Collection,
  'mu-record': Record,
  'mu-tracks': Tracks,
  'mu-player': Player,
  'mu-empty': Empty,
};
