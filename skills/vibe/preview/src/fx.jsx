// fx-stage renderer (see fx.mjs). The scene itself is mounted by src/fx/index.js into .fx-host.
import { useEffect, useRef } from 'react';
import { Img } from './pic.jsx';
import { mountFx, unmountFx } from './fx/index.js';

function useFx(kind, config) {
  const ref = useRef(null);
  const serialized = JSON.stringify(config ?? {});
  useEffect(() => {
    const element = ref.current;
    mountFx(element);
    return () => unmountFx(element);
  }, [kind, serialized]);
  return { ref, 'data-fx': kind, 'data-fx-config': serialized };
}

export function FxBackdrop({ kind, config, className = '' }) {
  const effect = useFx(kind, config);
  return <div {...effect} className={`fx-backdrop ${className}`} aria-hidden="true"><div className="fx-host" /></div>;
}

export const FxStage = ({ kind, eyebrow, title, description, actions = [], stats = [], note, height = 540, align = 'left', tone = 'dark', image, config }) => {
  const effect = useFx(kind, config);
  return (
    <section {...effect} className="fx-stage" data-align={align} data-tone={tone} style={{ '--fx-h': `${height}px` }}>
      {image && <Img image={image} alt="" className="fx-poster" />}
      <div className="fx-host" aria-hidden="true" />
      <div className="fx-content">
        {eyebrow && <p className="fx-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="fx-desc">{description}</p>}
        {actions.length > 0 && <div className="fx-actions">{actions.map(item => <a key={item.label} className="fx-btn" data-primary={Boolean(item.primary)} href={item.href ? `${item.href}.html` : '#'}>{item.label}</a>)}</div>}
        {stats.length > 0 && <dl className="fx-stats">{stats.map(item => <div key={item.label}><dt>{item.value}</dt><dd>{item.label}</dd></div>)}</dl>}
        {note && <p className="fx-note">{note}</p>}
      </div>
    </section>
  );
};

export const FxPanel = ({ kind, config, title, description, height = 280, legend = [], action }) => {
  const effect = useFx(kind, config);
  return (
    <section className="fx-panel">
      {(title || description) && <header>{title && <h3>{title}</h3>}{description && <p>{description}</p>}</header>}
      <div {...effect} className="fx-panel-scene" style={{ height }} aria-hidden="true"><div className="fx-host" /></div>
      {legend.length > 0 && <ul className="fx-legend">{legend.map((item, index) => <li key={item.label}><i data-n={index % 5} /><span>{item.label}</span>{item.value && <b>{item.value}</b>}</li>)}</ul>}
      {action && <a className="fx-panel-action" href={action.href ? `${action.href}.html` : '#'}>{action.label} →</a>}
    </section>
  );
};

export const fxRenderers = { 'fx-stage': FxStage, 'fx-panel': FxPanel };
