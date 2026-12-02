import { ArrowRight, BookOpen, Check, Clock, Flame, Languages, RotateCcw, Sparkles } from 'lucide-react';
import { FxBackdrop } from './fx.jsx';
import { Img } from './pic.jsx';

function LingoLink({ href, label, primary = false }) {
  return <a className="li-link" data-primary={primary} href={href + '.html'}>{label}<ArrowRight aria-hidden="true" /></a>;
}

function Welcome({ eyebrow, title, description, mascot, mascotWave, image, prompt, reply, action, secondary, effect }) {
  return (
    <section className="li-welcome">
      <div className="li-welcome-copy">
        <p className="li-welcome-kicker">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="li-welcome-description">{description}</p>
        <div className="li-welcome-actions"><LingoLink {...action} primary /><LingoLink {...secondary} /></div>
        <p className="li-welcome-note">Bài đầu tiên · 8 phút · Không cần đăng ký</p>
      </div>
      <div className="li-welcome-scene">
        <Img image={image} alt="" className="li-scene-photo" loading="eager" />
        {effect && <FxBackdrop {...effect} className="li-welcome-fx" />}
        <div className="li-be-portrait">
          <Img image={mascot} alt="Be, bạn dê đồng hành học tiếng Anh" className="li-be-still" loading="eager" />
          {mascotWave && <Img image={mascotWave} alt="" className="li-be-wave" loading="eager" />}
        </div>
        <div className="li-conversation" role="group" aria-label="Hội thoại trong bài học đầu">
          <p lang="en">{prompt}</p>
          <p lang="en">{reply}</p>
        </div>
      </div>
    </section>
  );
}

function Path({ title, description, action, items }) {
  return (
    <section className="li-section">
      <header className="li-section-head">
        <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
        {action && <LingoLink {...action} />}
      </header>
      <div className="li-path">
        {items.map(item => {
          const content = (
            <>
              <div className="li-cover"><Img image={item.image} /><span>{item.level}</span></div>
              <div className="li-path-copy">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="li-card-meta">
                  <span><Clock aria-hidden="true" />{item.duration}</span>
                  {item.status && <small>{item.status}</small>}
                  {item.href && <ArrowRight aria-hidden="true" />}
                </div>
              </div>
            </>
          );
          return item.href
            ? <a className="li-path-card" key={item.title} href={item.href + '.html'}>{content}</a>
            : <article className="li-path-card" key={item.title}>{content}</article>;
        })}
      </div>
    </section>
  );
}

function Dialogue({ title, context, image, turns, action }) {
  return (
    <section className="li-dialogue">
      <div className="li-dialogue-aside">
        <Img image={image} />
        <div><Languages aria-hidden="true" /><p>{context}</p></div>
      </div>
      <div className="li-dialogue-main">
        <h2>{title}</h2>
        <ol>{turns.map(({ speaker, phrase, translation }) => (
          <li key={phrase}><span>{speaker}</span><p lang="en">{phrase}</p><small>{translation}</small></li>
        ))}</ol>
        <LingoLink {...action} primary />
      </div>
    </section>
  );
}

function Flashcards({ title, description, items, empty, action }) {
  return (
    <section className="li-section">
      <header className="li-section-head"><div><h2>{title}</h2><p>{description}</p></div>{action && <LingoLink {...action} />}</header>
      {items.length ? (
        <div className="li-flashcards">
          {items.map(({ word, sound, type, meaning, example }) => (
            <details className="li-flashcard" key={word}>
              <summary>
                <small>{type}</small>
                <strong lang="en">{word}</strong>
                <span className="li-ipa" lang="en">{sound}</span>
                <span className="li-reveal"><RotateCcw aria-hidden="true" />Xem nghĩa</span>
              </summary>
              <div className="li-card-answer"><b>{meaning}</b><p lang="en">{example}</p></div>
            </details>
          ))}
        </div>
      ) : (
        <div className="li-empty"><BookOpen aria-hidden="true" /><p>{empty}</p></div>
      )}
    </section>
  );
}

function Quiz({ title, prompt, sentence, options, action, mascot }) {
  return (
    <section className="li-quiz">
      <header className="li-section-head"><div><h2>{title}</h2><p>{prompt}</p></div><Sparkles aria-hidden="true" /></header>
      {mascot && <div className="li-mascot-tip"><Img image={mascot} alt="" /><p><b>Be nhắc nhỏ</b><span>Đọc câu hỏi rồi chọn câu trả lời phù hợp nhé.</span></p></div>}
      <p className="li-question" lang="en">{sentence}</p>
      <div className="li-options">
        {options.map(({ choice, feedback, correct }) => (
          <details className="li-option" name="li-quiz-options" key={choice} data-correct={correct}>
            <summary><span lang="en">{choice}</span><ArrowRight aria-hidden="true" /></summary>
            <p>{feedback}</p>
          </details>
        ))}
      </div>
      <LingoLink {...action} primary />
    </section>
  );
}

function Week({ title, description, days, action, mascot }) {
  return (
    <section className="li-week">
      <header className="li-section-head"><div><h2>{title}</h2><p>{description}</p></div><Flame aria-hidden="true" /></header>
      {mascot && <div className="li-mascot-tip"><Img image={mascot} alt="" /><p><b>Cùng Be luyện mỗi ngày</b><span>Mỗi buổi học ngắn đều giúp bạn tiến bộ.</span></p></div>}
      <ol>{days.map(({ label, completed, today }) => (
        <li key={label} aria-current={today ? 'date' : undefined} data-completed={completed}>
          <span>{label}</span>
          {completed ? <Check aria-hidden="true" /> : <span className="li-day-dot" aria-hidden="true" />}
          <span className="sr-only">{completed ? 'Đã học' : 'Chưa học'}</span>
        </li>
      ))}</ol>
      <LingoLink {...action} />
    </section>
  );
}

function Steps({ title, description, action, items }) {
  return (
    <section className="li-section">
      <header className="li-section-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action && <LingoLink {...action} />}</header>
      <ol className="li-steps">{items.map(({ title: label, text, screen, action: stepAction }, index) => (
        <li key={label}>
          <div className="li-phone" aria-hidden="true">
            <header><b>{screen.title}</b>{screen.sub && <small>{screen.sub}</small>}</header>
            <ul>{screen.rows.map(row => <li key={row.text} data-side={row.side} data-state={row.state}><span lang="en">{row.text}</span>{row.sub && <small>{row.sub}</small>}</li>)}</ul>
            {screen.button && <span className="li-phone-button">{screen.button}</span>}
          </div>
          <div className="li-step-copy">
            <span className="li-step-n">Bước {index + 1}</span>
            <h3>{label}</h3><p>{text}</p>
            {stepAction && <LingoLink {...stepAction} />}
          </div>
        </li>
      ))}</ol>
    </section>
  );
}

export const lingoRenderers = {
  'li-welcome': Welcome,
  'li-steps': Steps,
  'li-path': Path,
  'li-dialogue': Dialogue,
  'li-flashcards': Flashcards,
  'li-quiz': Quiz,
  'li-week': Week,
};
