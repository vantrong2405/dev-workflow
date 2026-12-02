// Personal-finance blocks (see finance.mjs). Rings and the heatmap are drawn with CSS, the sparkline with one SVG path.
import { icons } from 'lucide-react';
import { Img } from './pic.jsx';
import { FxBackdrop } from './fx.jsx';

const Icon = ({ name }) => { const Component = icons[name]; return Component ? <Component aria-hidden="true" /> : null; };
const Head = ({ icon, hue = 'blue', title, range }) => (
  <div className="panel-head px-4">
    <div className="panel-title">
      {icon && <span className="hue-chip" data-hue={hue}><Icon name={icon} /></span>}
      <div><h3>{title}</h3></div>
    </div>
    {range && <span className="range-select">{range}</span>}
  </div>
);
const Panel = ({ children, className = '' }) => <section data-slot="card" className={`fin-panel ${className}`}>{children}</section>;
const ratioTone = ratio => (ratio >= 1 ? 'error' : ratio >= 0.85 ? 'warning' : 'ok');

function sparkPath(values) {
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const points = values.map((value, index) => [(index / (values.length - 1)) * 200, 56 - ((value - min) / (max - min || 1)) * 46]);
  const line = points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return { line, area: `${line} L200 60 L0 60 Z` };
}

export const HeroBalance = ({ label, value, delta, deltaTone, note, spark, accounts = [], actions = [], effect, layout }) => {
  const { line, area } = sparkPath(spark);
  return (
    <section className="fin-hero" data-layout={layout}>
      <svg className="fin-spark" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
        <path d={area} className="fin-spark-area" /><path d={line} className="fin-spark-line" />
      </svg>
      {effect && <FxBackdrop {...effect} className="fin-hero-fx" />}
      <div className="fin-hero-main">
        <p className="fin-hero-label">{label}</p>
        <b className="fin-hero-value">{value}</b>
        <p className="fin-hero-delta"><span data-tone={deltaTone}><Icon name={deltaTone === 'up' ? 'ArrowUpRight' : 'ArrowDownLeft'} />{delta}</span>{note && <small>{note}</small>}</p>
        {actions.length > 0 && <div className="fin-hero-actions">{actions.map(({ label, icon, href }) => href
          ? <a key={label} href={`${href}.html`}><Icon name={icon} />{label}</a>
          : <span key={label}><Icon name={icon} />{label}</span>)}</div>}
      </div>
      {accounts.length > 0 && <ul className="fin-hero-accounts">{accounts.map(account => <li key={account.label}><small>{account.label}</small><b>{account.value}</b></li>)}</ul>}
    </section>
  );
};

export const RankBars = ({ title, icon, hue, range, items }) => (
  <Panel>
    <Head icon={icon} hue={hue} title={title} range={range} />
    <ol className="fin-rank px-4">
      {items.map(item => (
        <li key={item.label} data-hue={item.hue ?? hue ?? 'blue'}>
          <span className="hue-chip small"><Icon name={item.icon} /></span>
          <div><p><b>{item.label}</b><span>{item.amount}</span></p><div className="fin-bar"><i style={{ width: `${item.share}%` }} /></div></div>
        </li>
      ))}
    </ol>
  </Panel>
);

export const Jars = ({ title, columns = 2, layout = 'rings', items }) => (
  <Panel>
    {title && <Head title={title} />}
    {layout === 'list' ? (
      <ul className="fin-budget">
        {items.map(item => {
          const ratio = item.spent / item.limit;
          return (
            <li key={item.label} data-hue={item.hue} data-state={ratioTone(ratio)}>
              <span className="hue-chip small"><Icon name={item.icon} /></span>
              <div className="fin-budget-name"><b>{item.label}</b>{item.hint && <small>{item.hint}</small>}</div>
              <div className="fin-bar"><i style={{ width: `${Math.min(100, ratio * 100)}%` }} /></div>
              <span className="fin-budget-amount">{item.display}</span>
              <em className="fin-budget-pct">{Math.round(ratio * 100)}%</em>
            </li>
          );
        })}
      </ul>
    ) : <div className="fin-jars px-4" style={{ '--cols': columns }}>
      {items.map(item => {
        const ratio = item.spent / item.limit;
        return (
          <div key={item.label} className="fin-jar" data-hue={item.hue} data-state={ratioTone(ratio)}>
            <div className="fin-ring" style={{ '--p': Math.min(100, ratio * 100) }}><span><Icon name={item.icon} /></span></div>
            <b>{item.label}</b>
            <span className="fin-jar-amount">{item.display}</span>
            {item.hint && <small>{item.hint}</small>}
          </div>
        );
      })}
    </div>}
  </Panel>
);

export const Goals = ({ title, icon, hue, range, items }) => (
  <Panel>
    <Head icon={icon} hue={hue} title={title} range={range} />
    <ul className="fin-goals px-4">
      {items.map(item => {
        const percent = Math.round((item.saved / item.target) * 100);
        return (
          <li key={item.label} data-hue={item.hue}>
            <span className={`fin-goal-icon ${item.image ? 'has-photo' : ''}`}>{item.image ? <Img image={item.image} alt={item.label} /> : item.icon ? <Icon name={item.icon} /> : item.emoji}</span>
            <div>
              <p><b>{item.label}</b><span>{item.display}</span></p>
              <div className="fin-bar" data-thick="true"><i style={{ width: `${Math.min(100, percent)}%` }} /></div>
              <p className="fin-goal-meta"><small>{item.due}</small><small>{percent}%</small></p>
              {item.note && <small className="fin-goal-note">{item.note}</small>}
            </div>
          </li>
        );
      })}
    </ul>
  </Panel>
);

export const Heatmap = ({ title, icon, hue, range, days, weeks, summary, legend }) => (
  <Panel>
    <Head icon={icon} hue={hue} title={title} range={range} />
    <div className="fin-heat px-4">
      <div className="fin-heat-days">{days.map(day => <span key={day}>{day}</span>)}</div>
      <div className="fin-heat-grid">{weeks.flat().map((level, index) => <i key={index} data-l={level} />)}</div>
      <p className="fin-heat-legend"><small>{legend.low}</small>{[0, 1, 2, 3, 4].map(level => <i key={level} data-l={level} />)}<small>{legend.high}</small></p>
      <p className="fin-heat-summary">{summary}</p>
    </div>
  </Panel>
);

export const DayGroups = ({ title, icon, hue, range, groups }) => (
  <Panel>
    {title && <Head icon={icon} hue={hue} title={title} range={range} />}
    <div className="fin-days">
      {groups.map(group => (
        <section key={group.label}>
          <header><b>{group.label}</b><span>{group.total}</span></header>
          <ul>
            {group.items.map(item => (
              <li key={item.title + item.meta}>
                <span data-image={item.tone ?? 'accent'} className="tile fin-day-icon"><Icon name={item.icon} /></span>
                <div><b>{item.title}</b><small>{item.meta}</small></div>
                {item.chip && <em className="fin-chip">{item.chip}</em>}
                <strong data-tone={item.amountTone ?? 'neutral'}>{item.amount}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </Panel>
);

export const financeRenderers = { 'hero-balance': HeroBalance, 'rank-bars': RankBars, jars: Jars, goals: Goals, heatmap: Heatmap, 'day-groups': DayGroups };
