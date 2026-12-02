// fx-stage renderer (see fx.mjs). The scene itself is mounted by src/fx/index.js into .fx-host.
import { useEffect, useRef } from 'react';
import { Img } from './pic.jsx';
import { mountFx, unmountFx } from './fx/index.js';
import { ModelViewer } from './model-viewer.jsx';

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

export const FxStage = ({ kind, eyebrow, title, description, actions = [], stats = [], note, height = 540, align = 'left', tone = 'dark', image, config, viewer }) => {
  const effect = useFx(kind, config);
  return (
    <section {...effect} className="fx-stage" data-align={align} data-tone={tone} style={{ '--fx-h': `${height}px` }}>
      {image && <Img image={image} alt="" className="fx-poster" />}
      <div className="fx-host" aria-hidden="true" />
      {viewer && <ModelViewer viewer={viewer} placement="hero" />}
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

export const FxPanel = ({ kind, config, title, description, image, height = 280, layout, legend = [], action, viewer }) => {
  const effect = useFx(kind, config);
  const Heading = layout === 'feature' ? 'h2' : 'h3';
  const scene = <div {...effect} className="fx-panel-scene" style={{ '--fx-panel-height': `${height}px` }} aria-hidden="true">
    {image && <Img image={image} alt="" className="fx-poster" />}
    <div className="fx-host" />
  </div>;
  return (
    <section className="fx-panel" data-layout={layout}>
      {(title || description) && <header>{title && <Heading>{title}</Heading>}{description && <p>{description}</p>}</header>}
      {viewer ? <div className="model-preview">{scene}<ModelViewer viewer={viewer} placement="preview" /></div> : scene}
      {legend.length > 0 && <ul className="fx-legend">{legend.map((item, index) => <li key={item.label}><i data-n={index % 5} /><span>{item.label}</span>{item.value && <b>{item.value}</b>}</li>)}</ul>}
      {action && <a className="fx-panel-action" href={action.href ? `${action.href}.html` : '#'}>{action.label} →</a>}
    </section>
  );
};

export const fxRenderers = { 'fx-stage': FxStage, 'fx-panel': FxPanel };
