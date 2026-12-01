// Project and people-ops block renderers (see project.mjs). Pattern: src/market.jsx and src/finance.jsx.
// pj-* = project / sprint blocks, hr-* = HR blocks. Rings, bars, gantt and org tree are plain CSS; the burndown is one SVG.
import { icons } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Img } from './pic.jsx';
import { faceOf, IconTile } from './work.jsx';
import { FxBackdrop } from './fx.jsx';

const Icon = ({ name }) => { const Component = icons[name]; return Component ? <Component aria-hidden="true" /> : null; };
const Link = ({ href, className, children, ...rest }) => (href ? <a className={className} href={`${href}.html`} {...rest}>{children}</a> : <div className={className} {...rest}>{children}</div>);
const Panel = ({ children, className = '', ...rest }) => <section data-slot="card" className={`pj-panel ${className}`} {...rest}>{children}</section>;
const Head = ({ icon, hue = 'violet', title, description, range, children }) => (
  <div className="panel-head pj-head">
    <div className="panel-title">
      {icon && <span className="hue-chip" data-hue={hue}><Icon name={icon} /></span>}
      <div><h3>{title}</h3>{description && <p>{description}</p>}</div>
    </div>
    {(range || children) && <div className="panel-tools">{children}{range && <span className="range-select">{range}</span>}</div>}
  </div>
);
// Face crop by name (or by initials when the block only carries those); initials on a tinted circle when the person is unknown.
const Avatar = ({ initials, name, hue = 'violet', size }) => {
  const face = faceOf(name, initials);
  return face
    ? <span className="pj-av has-photo" data-hue={hue} data-size={size} role="img" aria-label={name ?? initials} title={name ?? initials}><Img image={face} alt="" /></span>
    : <span className="pj-av" data-hue={hue} data-size={size}>{initials}</span>;
};
const Chip = ({ tone = 'neutral', children }) => <span className="pj-chip" data-tone={tone}>{children}</span>;
const Label = ({ text, hue }) => <span className="pj-label" data-hue={hue}>{text}</span>;
const pct = (value, max) => Math.max(0, Math.min(100, (value / max) * 100));

const priorityIcon = { urgent: 'ChevronsUp', high: 'ChevronUp', medium: 'Equal', low: 'ChevronDown' };
const Priority = ({ level }) => <span className="pj-prio" data-level={level} aria-label={level}><Icon name={priorityIcon[level]} /></span>;
const typeIcon = { story: 'Bookmark', bug: 'Bug', task: 'SquareCheck', epic: 'Zap' };
const Type = ({ type }) => <span className="pj-type" data-type={type}><Icon name={typeIcon[type]} /></span>;

/* ================= project ================= */

export const PjToolbar = ({ title, code, sprint, views, people = [], more, filters = [], action }) => (
  <div className="pj-toolbar">
    <div className="pj-toolbar-title">
      <h2>{title}</h2>{code && <Chip tone="accent">{code}</Chip>}{sprint && <Chip>{sprint}</Chip>}
    </div>
    <nav className="pj-views" aria-label="Chế độ xem">
      {views.map(view => (
        <Link key={view.label} href={view.href} className="pj-view" aria-current={view.current ? 'page' : undefined}><Icon name={view.icon} />{view.label}</Link>
      ))}
    </nav>
    <div className="pj-toolbar-end">
      {people.length > 0 && <div className="pj-stack">{people.map((p, i) => <Avatar key={i} initials={p.initials} hue={p.hue} size="sm" />)}{more && <span className="pj-av pj-more" data-size="sm">{more}</span>}</div>}
      {filters.map(filter => <span key={filter} className="pj-filter">{filter}<Icon name="ChevronDown" /></span>)}
      {action && <Button size="sm"><Icon name={action.icon ?? 'Plus'} />{action.label}</Button>}
    </div>
  </div>
);

export const PjOverview = ({ code, title, description, status, statusTone, percent, ringLabel, meta, milestones, effect }) => (
  <Panel className="pj-overview">
    <div className="pj-ov-top">
      <div className="pj-ring" style={{ '--p': percent }}><div><b>{percent}%</b><small>{ringLabel}</small></div></div>
      <div className="pj-ov-info">
        <p className="pj-ov-line"><Chip tone="accent">{code}</Chip><Chip tone={statusTone}>{status}</Chip></p>
        <h2>{title}</h2>
        {description && <p className="pj-ov-desc">{description}</p>}
        <dl className="pj-ov-meta">{meta.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
      </div>
      {effect && <FxBackdrop {...effect} className="pj-ov-effect" />}
    </div>
    <ol className="pj-miles" style={{ '--n': milestones.length }}>
      {milestones.map(item => (
        <li key={item.label} data-state={item.state}>
          <i>{item.state === 'done' && <Icon name="Check" />}</i>
          <b>{item.label}</b><small>{item.date}</small>
        </li>
      ))}
    </ol>
  </Panel>
);

export const PjBurndown = ({ title, description, icon = 'TrendingDown', unit, ideal, actual, labels, todayLabel, summary = [] }) => {
  const max = Math.max(ideal[0], actual[0]) * 1.08;
  const xy = (value, index, count) => [(index / (count - 1)) * 100, 40 - (value / max) * 40];
  const line = (values, count) => values.map((v, i) => xy(v, i, count)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  const last = actual.length - 1;
  const [tx, ty] = xy(actual[last], last, ideal.length);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map(f => Math.round((max / 1.08) * f));
  return (
    <Panel>
      <Head icon={icon} hue="violet" title={title} description={description}>
        <ul className="legend-dots"><li data-hue="violet"><i />Thực tế</li><li className="pj-ideal"><i />Lý tưởng</li></ul>
      </Head>
      <div className="pj-burn">
        <ol className="pj-burn-y">{ticks.map((t, i) => <li key={i}>{t}</li>)}</ol>
        <div className="pj-burn-plot">
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            {[0, 10, 20, 30, 40].map(y => <line key={y} x1="0" x2="100" y1={y} y2={y} className="pj-burn-grid" />)}
            <path d={`${line(actual, ideal.length)} L${tx.toFixed(2)} 40 L0 40 Z`} className="pj-burn-area" />
            <path d={line(ideal, ideal.length)} className="pj-burn-ideal" />
            <path d={line(actual, ideal.length)} className="pj-burn-actual" />
          </svg>
          <span className="pj-burn-dot" style={{ left: `${tx}%`, top: `${(ty / 40) * 100}%` }}>{todayLabel && <em>{todayLabel}</em>}</span>
          <ol className="pj-burn-x">{labels.map(l => <li key={l}>{l}</li>)}</ol>
        </div>
      </div>
      <p className="pj-burn-unit">{unit}</p>
      {summary.length > 0 && <dl className="pj-burn-sum">{summary.map(s => <div key={s.label} data-tone={s.tone ?? 'neutral'}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>}
    </Panel>
  );
};

export const PjWorkload = ({ title, description, icon = 'Users', range, href, unit, items }) => {
  const scale = Math.max(...items.map(i => Math.max(i.load, i.capacity)));
  return (
    <Panel>
      <Head icon={icon} hue="amber" title={title} description={description} range={range} />
      <ul className="pj-load">
        {items.map(item => {
          const ratio = item.load / item.capacity;
          const state = ratio > 1 ? 'over' : ratio >= 0.85 ? 'high' : 'ok';
          return (
            <li key={item.name} data-state={state}>
              <Link href={href} className="pj-load-who"><Avatar initials={item.initials} name={item.name} hue={item.hue} /><span><b>{item.name}</b>{(item.role || item.tasks) && <small>{item.role}{item.role && item.tasks && ' · '}{item.tasks}</small>}</span></Link>
              <div className="pj-load-bar" aria-label={`${item.load}/${item.capacity}`}>
                <i className="pj-cap" style={{ width: `${pct(item.capacity, scale)}%` }} />
                <i className="pj-fill" style={{ width: `${pct(item.load, scale)}%` }} />
              </div>
              <span className="pj-load-num"><b>{item.load}</b>/{item.capacity} {unit}{item.note && <em>{item.note}</em>}</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};

export const PjBoard = ({ columns }) => (
  <div className="pj-board" style={{ '--n': columns.length }}>
    {columns.map(col => (
      <section key={col.title} className="pj-col" data-tone={col.tone ?? 'neutral'}>
        <header><i /><h3>{col.title}</h3><b>{col.cards.length}</b>{col.limit && <small>{col.limit}</small>}<Icon name="Plus" /></header>
        <div className="pj-cards">
          {col.cards.map(card => (
            <Link key={card.key} href={card.href} className="pj-card" data-done={Boolean(card.done)}>
              <p className="pj-card-top"><span>{card.key}</span>{card.points && <em>{card.points}</em>}<Priority level={card.priority} /></p>
              <h4>{card.title}</h4>
              {card.labels && <p className="pj-labels">{card.labels.map(l => <Label key={l.text} text={l.text} hue={l.hue} />)}</p>}
              <footer>
                <span className="pj-meta">
                  {card.subtasks && <span><Icon name="ListChecks" />{card.subtasks}</span>}
                  {card.comments > 0 && <span><Icon name="MessageSquare" />{card.comments}</span>}
                  {card.due && <span data-tone={card.dueTone ?? 'neutral'} className="pj-due"><Icon name="Calendar" />{card.due}</span>}
                </span>
                <Avatar initials={card.initials} hue={card.hue} size="sm" />
              </footer>
            </Link>
          ))}
          {col.cards.length === 0 && col.empty && <p className="pj-col-empty"><Icon name="Inbox" />{col.empty}</p>}
          {col.add && <span className="pj-add"><Icon name="Plus" />{col.add}</span>}
        </div>
      </section>
    ))}
  </div>
);

export const PjBacklog = ({ title, search, groups }) => (
  <Panel className="pj-backlog">
    {(title || search) && <div className="pj-backlog-bar">{title && <h3>{title}</h3>}{search && <div className="pj-search"><Icon name="Search" /><span>{search}</span></div>}</div>}
    {groups.map(group => (
      <section key={group.title} className="pj-group">
        <header>
          <Icon name={group.open === false ? 'ChevronRight' : 'ChevronDown'} />
          <h4>{group.title}</h4>
          {group.dates && <small>{group.dates}</small>}
          {group.tag && <Chip tone={group.tagTone}>{group.tag}</Chip>}
          {group.goal && <p>{group.goal}</p>}
          <b className="pj-points">{group.points}</b>
        </header>
        <ul>
          {group.items.map(item => (
            <li key={item.key}>
              <Link href={item.href} className="pj-row">
                <span className="pj-grip"><Icon name="GripVertical" /></span>
                <Type type={item.type} />
                <span className="pj-key">{item.key}</span>
                <span className="pj-row-title"><b>{item.title}</b>{item.labels && item.labels.map(l => <Label key={l.text} text={l.text} hue={l.hue} />)}</span>
                <Priority level={item.priority} />
                <Chip tone={item.statusTone}>{item.status}</Chip>
                <Avatar initials={item.initials} hue={item.hue} size="sm" />
                <em className="pj-est">{item.points}</em>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </Panel>
);

export const PjTask = ({ code, type, title, status, statusTone, paragraphs, criteria = [], criteriaTitle, actions = [] }) => (
  <Panel className="pj-task">
    <p className="pj-task-top"><Type type={type} /><span className="pj-key">{code}</span><Chip tone={statusTone}>{status}</Chip></p>
    <h1>{title}</h1>
    <div className="pj-task-body">{paragraphs.map(p => <p key={p}>{p}</p>)}</div>
    {criteria.length > 0 && (
      <div className="pj-criteria"><h4>{criteriaTitle}</h4><ul>{criteria.map(c => <li key={c}><Icon name="CircleCheck" />{c}</li>)}</ul></div>
    )}
    {actions.length > 0 && <div className="pj-task-actions">{actions.map((a, i) => <Button key={a.label} size="sm" variant={i === 0 ? 'default' : 'outline'}>{a.icon && <Icon name={a.icon} />}{a.label}</Button>)}</div>}
  </Panel>
);

export const PjChecklist = ({ title, icon = 'ListChecks', add, items }) => {
  const done = items.filter(i => i.done).length;
  return (
    <Panel>
      <Head icon={icon} hue="green" title={title}><b className="pj-count">{done}/{items.length}</b></Head>
      <div className="pj-bar"><i style={{ width: `${pct(done, items.length)}%` }} /></div>
      <ul className="pj-checks">
        {items.map(item => (
          <li key={item.text} data-done={item.done}>
            <span className="pj-check">{item.done && <Icon name="Check" />}</span>
            <span className="pj-check-text">{item.text}</span>
            {item.assignee && <Avatar initials={item.assignee} hue="blue" size="sm" />}
          </li>
        ))}
      </ul>
      {add && <span className="pj-add"><Icon name="Plus" />{add}</span>}
    </Panel>
  );
};

export const PjAttachments = ({ title, upload, items }) => (
  <Panel>
    <Head icon="Paperclip" hue="blue" title={title}><b className="pj-count">{items.length}</b></Head>
    <div className="pj-files">
      {items.map(file => (
        <div key={file.name} className="pj-file">
          <IconTile icon={file.icon ?? 'FileText'} tone={file.tone} className="pj-file-art" />
          <span><b>{file.name}</b><small>{file.meta}</small></span>
        </div>
      ))}
      {upload && <div className="pj-file pj-upload"><Icon name="Plus" /><span>{upload}</span></div>}
    </div>
  </Panel>
);

export const PjComments = ({ title, placeholder, send, items }) => (
  <Panel>
    <Head icon="MessageSquare" hue="violet" title={title}><b className="pj-count">{items.length}</b></Head>
    <ul className="pj-comments">
      {items.map(c => (
        <li key={c.author + c.time}>
          <Avatar initials={c.initials} name={c.author} hue={c.hue} />
          <div>
            <p className="pj-c-head"><b>{c.author}</b>{c.role && <Chip>{c.role}</Chip>}<small>{c.time}</small></p>
            <p className="pj-c-text">{c.text}</p>
            {c.reactions && <p className="pj-react">{c.reactions.map(r => (typeof r === 'string' ? <span key={r}>{r}</span> : <span key={r.icon}><Icon name={r.icon} />{r.count}</span>))}</p>}
          </div>
        </li>
      ))}
    </ul>
    <div className="pj-compose"><span>{placeholder}</span><Button size="sm"><Icon name="Send" />{send}</Button></div>
  </Panel>
);

export const PjProps = ({ title, items }) => (
  <Panel>
    {title && <Head title={title} />}
    <dl className="pj-props">
      {items.map(item => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>
            {item.initials && <Avatar initials={item.initials} hue={item.hue} size="sm" />}
            {item.value && <span data-tone={item.tone ?? 'neutral'} className="pj-prop-v">{item.value}</span>}
            {item.chips && <span className="pj-labels">{item.chips.map(c => <Label key={c.text} text={c.text} hue={c.hue} />)}</span>}
          </dd>
        </div>
      ))}
    </dl>
  </Panel>
);

export const PjGantt = ({ title, description, months, today, todayLabel, rows, milestones = [], deps = [], legend = [] }) => {
  const n = months.reduce((sum, m) => sum + m.weeks, 0);
  const R = rows.length;
  const curve = ({ from, to }) => {
    const a = rows[from]; const b = rows[to];
    const x1 = a.start + a.span; const y1 = from + 0.5; const x2 = b.start; const y2 = to + 0.5;
    const mid = x1 + Math.min(0.35, Math.max(0.12, (x2 - x1) / 2));
    return `M${x1} ${y1} H${mid} V${y2} H${x2 - 0.02}`;
  };
  return (
    <Panel className="pj-gantt-panel">
      {(title || legend.length > 0) && (
        <Head icon="Route" hue="violet" title={title ?? ''} description={description}>
          <ul className="pj-legend">{legend.map(l => <li key={l.label} data-state={l.state}><i />{l.label}</li>)}</ul>
        </Head>
      )}
      <div className="pj-gantt-scroll">
        <div className="pj-gantt" style={{ '--n': n, '--t': today / n, '--rows': R }}>
          <div className="pj-g-head">
            <div className="pj-g-corner" />
            <div className="pj-g-months">{months.map(m => <span key={m.label} style={{ gridColumn: `span ${m.weeks}` }}>{m.label}</span>)}</div>
          </div>
          <div className="pj-g-body">
            <div className="pj-g-today"><b>{todayLabel}</b></div>
            <svg className="pj-g-deps" viewBox={`0 0 ${n} ${R}`} preserveAspectRatio="none" aria-hidden="true">
              {deps.map((d, i) => <g key={i}><path d={curve(d)} className="pj-dep" /><path d={`M${rows[d.to].start - 0.02} ${d.to + 0.5} l-0.14 -0.12 v0.24 z`} className="pj-dep-head" /></g>)}
            </svg>
            {rows.map((row, i) => (
              <div key={row.label} className="pj-g-row" data-hue={row.hue}>
                <Link href={row.href} className="pj-g-label"><Avatar initials={row.initials} hue={row.hue} size="sm" /><span><b>{row.label}</b>{row.sub && <small>{row.sub}</small>}</span></Link>
                <div className="pj-g-track">
                  <span className="pj-bar-gantt" data-state={row.state} style={{ gridColumn: `${row.start + 1} / span ${row.span}`, '--pg': `${row.progress}%` }}>
                    <i />{row.bar && <em>{row.bar}</em>}
                    {row.state === 'done' && <Icon name="Check" />}{row.state === 'risk' && <Icon name="TriangleExclamationPoint" />}
                  </span>
                  {milestones.filter(m => m.row === i).map(m => (
                    <span key={m.label} className="pj-mile" style={{ gridColumn: `${m.at + 1} / span 1` }}><Icon name="Diamond" /><em>{m.label}</em></span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
};

export const PjSplit = ({ title, description, icon = 'ChartPie', total, segments }) => {
  const sum = segments.reduce((s, x) => s + x.value, 0);
  return (
    <Panel>
      <Head icon={icon} hue="green" title={title} description={description}><b className="pj-count">{total}</b></Head>
      <div className="pj-split" role="img">{segments.map(s => <i key={s.label} data-hue={s.hue} style={{ flexGrow: s.value || 0.01, width: `${pct(s.value, sum)}%` }} />)}</div>
      <ul className="pj-split-legend">{segments.map(s => <li key={s.label} data-hue={s.hue}><i /><span>{s.label}</span><b>{s.display}</b></li>)}</ul>
    </Panel>
  );
};

// layout "table": one dense row per project (Linear-style list) instead of a card wall.
const PjProjectTable = ({ items, headers = ['Dự án', 'Trạng thái', 'Phụ trách', 'Tiến độ', 'Công việc', 'Hạn'] }) => (
  <Panel className="pj-ptable-panel">
    <div className="hr-table-wrap">
      <table className="pj-ptable">
        <thead><tr>{headers.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {items.map(item => (
            <tr key={item.code}>
              <td><Link href={item.href} className="pj-pt-name">
                {item.image ? <span className="pj-pt-thumb has-photo"><Img image={item.image} alt="" /></span> : <IconTile icon={item.icon ?? 'Folder'} tone={item.tone} className="pj-pt-thumb" />}
                <span><b>{item.name}</b><small><em>{item.code}</em>{item.description}</small></span>
              </Link></td>
              <td><Chip tone={item.statusTone}>{item.status}</Chip></td>
              <td><div className="pj-stack"><Avatar initials={item.lead.initials} hue={item.lead.hue} size="sm" />{item.members.map((m, i) => <Avatar key={i} initials={m.initials} hue={m.hue} size="sm" />)}{item.extra && <span className="pj-av pj-more" data-size="sm">{item.extra}</span>}</div></td>
              <td><span className="pj-pt-prog"><span className="pj-bar"><i style={{ width: `${item.percent}%` }} /></span><b>{item.percent}%</b></span></td>
              <td className="pj-pt-num">{item.tasks}</td>
              <td className="pj-pt-num">{item.due}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Panel>
);

export const PjProjects = ({ columns, layout, items }) => (layout === 'table' ? <PjProjectTable items={items} /> :
  <div className="pj-projects" style={{ '--cols': columns }}>
    {items.map(item => (
      <Link key={item.code} href={item.href} className="pj-project" data-slot="card">
        {item.image && <div className="pj-project-cover has-photo"><Img image={item.image} alt="" /><span className="pj-project-code">{item.code}</span></div>}
        <div className="pj-project-top">
          {!item.image && <IconTile icon={item.icon ?? 'Folder'} tone={item.tone} className="pj-project-art" />}
          <span className="pj-project-id"><b>{item.name}</b><small>{item.code}</small></span>
          <Chip tone={item.statusTone}>{item.status}</Chip>
        </div>
        <p className="pj-project-desc">{item.description}</p>
        <div className="pj-project-prog"><div className="pj-bar"><i style={{ width: `${item.percent}%` }} /></div><p><span>{item.tasks}</span><b>{item.percent}%</b></p></div>
        <footer>
          <div className="pj-stack"><Avatar initials={item.lead.initials} hue={item.lead.hue} size="sm" />{item.members.map((m, i) => <Avatar key={i} initials={m.initials} hue={m.hue} size="sm" />)}{item.extra && <span className="pj-av pj-more" data-size="sm">{item.extra}</span>}</div>
          <span className="pj-due"><Icon name="CalendarClock" />{item.due}</span>
        </footer>
      </Link>
    ))}
  </div>
);

/* ================= HR ================= */

export const HrPeople = ({ variant, title, search, filters = [], columns = [], toggle, primary, link, icon, items }) => (
  <Panel className="hr-people" data-variant={variant}>
    {variant === 'list' ? (
      <Head icon={icon ?? 'Users'} hue="green" title={title ?? ''}>{link && <span className="link">{link}</span>}</Head>
    ) : (
      <div className="hr-toolbar">
        {search && <div className="hr-search"><Icon name="Search" /><span>{search}</span></div>}
        {filters.map(f => <span key={f} className="pj-filter">{f}<Icon name="ChevronDown" /></span>)}
        {toggle && <span className="hr-toggle"><b data-on={variant === 'table'}><Icon name="List" />{toggle.table}</b><b data-on={variant === 'grid'}><Icon name="LayoutGrid" />{toggle.grid}</b></span>}
        {primary && <Button size="sm"><Icon name="UserPlus" />{primary}</Button>}
      </div>
    )}
    {variant === 'table' && (
      <div className="hr-table-wrap">
        <table className="hr-table">
          <thead><tr>{columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {items.map(p => (
              <tr key={p.code ?? p.name}>
                <td><Link href={p.href} className="hr-who"><Avatar initials={p.initials} name={p.name} hue={p.hue} /><span><b>{p.name}</b>{p.email && <small>{p.email}</small>}</span></Link></td>
                <td className="hr-code">{p.code}</td>
                <td><span className="pj-label" data-hue={p.hue}>{p.dept}</span></td>
                <td>{p.role}</td>
                <td>{p.place}</td>
                <td className="hr-since">{p.since}</td>
                <td>{p.status && <Chip tone={p.statusTone}>{p.status}</Chip>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    {variant === 'grid' && (
      <div className="hr-grid">
        {items.map(p => (
          <Link key={p.name} href={p.href} className="hr-card">
            <Avatar initials={p.initials} name={p.name} hue={p.hue} size="card" />
            <b>{p.name}</b><small>{p.role}</small>
            <span className="pj-label" data-hue={p.hue}>{p.dept}</span>
            {p.email && <em>{p.email}</em>}
            {p.status && <Chip tone={p.statusTone}>{p.status}</Chip>}
          </Link>
        ))}
      </div>
    )}
    {variant === 'list' && (
      <ul className="hr-list">
        {items.map(p => (
          <li key={p.name}>
            <Link href={p.href} className="hr-list-row">
              <Avatar initials={p.initials} name={p.name} hue={p.hue} />
              <span><b>{p.name}</b><small>{p.role} · {p.dept}</small></span>
              {p.note && <em data-tone={p.statusTone ?? 'neutral'}>{p.noteIcon && <Icon name={p.noteIcon} />}{p.note}</em>}
            </Link>
          </li>
        ))}
      </ul>
    )}
  </Panel>
);

export const HrProfile = ({ name, initials, hue, role, dept, status, statusTone, chips = [], contacts = [], facts, actions = [] }) => (
  <Panel className="hr-profile">
    <div className="hr-cover" aria-hidden="true" />
    <div className="hr-profile-main">
      <Avatar initials={initials} name={name} hue={hue} size="xl" />
      <div className="hr-profile-id">
        <h2>{name}</h2>
        <p>{role} · {dept}</p>
        <p className="hr-profile-chips"><Chip tone={statusTone}>{status}</Chip>{chips.map(c => <Chip key={c}>{c}</Chip>)}</p>
      </div>
      {contacts.length > 0 && <ul className="hr-contacts">{contacts.map(c => <li key={c.value}><Icon name={c.icon} />{c.value}</li>)}</ul>}
      {actions.length > 0 && <div className="hr-profile-actions">{actions.map((a, i) => <Button key={a.label} size="sm" variant={i === 0 ? 'default' : 'outline'}>{a.icon && <Icon name={a.icon} />}{a.label}</Button>)}</div>}
    </div>
    <dl className="hr-facts" style={{ '--n': facts.length }}>{facts.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
  </Panel>
);

export const HrApprovals = ({ title, description, icon = 'ClipboardCheck', range, approve, reject, items }) => (
  <Panel>
    <Head icon={icon} hue="amber" title={title} description={description} range={range} />
    <ul className="hr-queue">
      {items.map(item => (
        <li key={item.name + item.range} data-state={item.state}>
          <Link href={item.href} className="hr-q-who"><Avatar initials={item.initials} name={item.name} hue={item.hue} /><span><b>{item.name}</b><small>{item.sent}</small></span></Link>
          <div className="hr-q-body">
            <p><span className="pj-label" data-hue={item.typeHue ?? 'blue'}>{item.type}</span><b>{item.range}</b><em>{item.days}</em></p>
            {item.reason && <small>{item.reason}</small>}
            {item.warn && <small className="hr-warn"><Icon name="TriangleExclamationPoint" />{item.warn}</small>}
          </div>
          <div className="hr-q-act">
            {item.state === 'pending' ? (
              <><Button size="sm" variant="outline" className="hr-reject"><Icon name="X" />{reject}</Button><Button size="sm"><Icon name="Check" />{approve}</Button></>
            ) : <Chip tone={item.state === 'approved' ? 'success' : 'error'}>{item.stateLabel ?? item.state}</Chip>}
          </div>
        </li>
      ))}
    </ul>
  </Panel>
);

export const HrBalances = ({ title, columns = 4, items }) => (
  <Panel>
    {title && <Head title={title} />}
    <div className="hr-balances" data-cols={columns} style={{ '--cols': columns }}>
      {items.map(item => (
        // ponytail: a ledger row (label, remaining, used bar), no icon ring: balances read like a statement, not a tile wall.
        <div key={item.label} className="hr-bal" data-hue={item.hue}>
          <b>{item.label}</b><span className="hr-bal-n">{item.display}</span>
          <span className="hr-bal-bar" role="img" aria-label={`${item.used} / ${item.total}`}><i style={{ width: `${pct(item.used, item.total)}%` }} /></span>
          {item.hint && <small>{item.hint}</small>}
        </div>
      ))}
    </div>
  </Panel>
);

const runs = cells => cells.map((kind, i) => {
  if (!kind) return '';
  const before = cells[i - 1] === kind; const after = cells[i + 1] === kind;
  return before && after ? 'mid' : before ? 'end' : after ? 'start' : 'single';
});

export const HrCalendar = ({ title, description, icon = 'CalendarDays', range, days, today, legend, rows }) => (
  <Panel>
    <Head icon={icon} hue="blue" title={title} description={description} range={range}>
      <ul className="hr-legend">{legend.map(l => <li key={l.label} data-kind={l.kind}><i />{l.label}</li>)}</ul>
    </Head>
    <div className="hr-cal-scroll">
      <div className="hr-cal" style={{ '--n': days.length }}>
        <div className="hr-cal-row hr-cal-head"><span />{days.map((d, i) => <span key={i} className="hr-day" data-weekend={Boolean(d.weekend)} data-today={i === today}><small>{d.label}</small><b>{d.date}</b></span>)}</div>
        {rows.map(row => {
          const r = runs(row.cells);
          return (
            <div key={row.name} className="hr-cal-row">
              <span className="hr-cal-who"><Avatar initials={row.initials} name={row.name} hue={row.hue} size="sm" />{row.name}</span>
              {row.cells.map((kind, i) => <span key={i} className="hr-cell" data-weekend={Boolean(days[i].weekend)} data-today={i === today}>{kind && <i data-kind={kind} data-run={r[i]} />}</span>)}
            </div>
          );
        })}
      </div>
    </div>
  </Panel>
);

const flagIcon = { late: 'Clock', absent: 'CircleExclamationPoint', leave: 'Umbrella', ot: 'Zap' };
export const HrTimesheet = ({ title, description, icon = 'Clock', range, days, today, totalLabel, legend, rows }) => (
  <Panel>
    <Head icon={icon} hue="green" title={title} description={description} range={range}>
      <ul className="hr-legend">{legend.map(l => <li key={l.label} data-flag={l.flag}><i />{l.label}</li>)}</ul>
    </Head>
    <div className="hr-cal-scroll">
      <table className="hr-ts">
        <thead>
          <tr><th scope="col" />{days.map((d, i) => <th key={i} scope="col" data-weekend={Boolean(d.weekend)} data-today={i === today}><small>{d.label}</small><b>{d.date}</b></th>)}<th scope="col">{totalLabel}</th></tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.name}>
              <th scope="row"><span className="hr-who"><Avatar initials={row.initials} name={row.name} hue={row.hue} size="sm" /><span><b>{row.name}</b>{row.dept && <small>{row.dept}</small>}</span></span></th>
              {row.cells.map((cell, i) => (
                <td key={i} data-flag={cell.flag ?? ''} data-weekend={Boolean(days[i].weekend)} data-today={i === today}>
                  <b>{cell.hours}</b>
                  {cell.note && <small>{cell.flag && <Icon name={flagIcon[cell.flag]} />}{cell.note}</small>}
                </td>
              ))}
              <td className="hr-ts-total"><b>{row.total}</b>{row.target && <small>{row.target}</small>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Panel>
);

const Stars = ({ value }) => <span className="hr-stars" aria-label={`${value} / 5`}>{[1, 2, 3, 4, 5].map(n => <span key={n} data-on={n <= value}><Icon name="Star" /></span>)}</span>;

export const HrPipeline = ({ columns }) => (
  <div className="pj-board hr-pipeline" style={{ '--n': columns.length }}>
    {columns.map(col => (
      <section key={col.title} className="pj-col" data-tone={col.tone ?? 'neutral'}>
        <header><i /><h3>{col.title}</h3><b>{col.cards.length}</b>{col.total && <small>{col.total}</small>}</header>
        <div className="pj-cards">
          {col.cards.map(c => (
            <Link key={c.name} href={c.href} className="pj-card hr-cand">
              <p className="hr-cand-top"><Avatar initials={c.initials} name={c.name} hue={c.hue} size="lg" /><span><b>{c.name}</b><small>{c.role}</small></span><em>{c.age}</em></p>
              <p className="pj-labels"><span className="hr-source"><Icon name="Link" />{c.source}</span>{c.tags && c.tags.map(t => <Label key={t} text={t} hue={c.hue} />)}</p>
              {c.rating !== undefined && <Stars value={c.rating} />}
              {c.note && <p className="hr-cand-note"><Icon name={c.noteIcon ?? 'CalendarClock'} />{c.note}</p>}
            </Link>
          ))}
          {col.cards.length === 0 && col.empty && <p className="pj-col-empty"><Icon name="UserPlus" />{col.empty}</p>}
        </div>
      </section>
    ))}
  </div>
);

const OrgNode = ({ node, depth }) => (
  <>
    <Link href={node.href} className="hr-node" data-depth={depth}>
      <Avatar initials={node.initials} name={node.name} hue={node.hue} size={depth === 0 ? 'lg' : undefined} />
      <span><b>{node.name}</b><small>{node.role}</small></span>
      {node.count && <em>{node.count}</em>}
    </Link>
    {node.reports && depth === 0 && <ul className="hr-row">{node.reports.map(child => <li key={child.name}><div className="hr-col"><OrgNode node={child} depth={1} /></div></li>)}</ul>}
    {node.reports && depth >= 1 && <ul className="hr-stack">{node.reports.map(child => <li key={child.name}><OrgNode node={child} depth={depth + 1} /></li>)}</ul>}
  </>
);

export const HrOrgchart = ({ title, root, legend }) => (
  <Panel className="hr-org">
    {(title || legend) && <Head icon="Building" hue="green" title={title ?? ''}>{legend && <small className="pj-muted">{legend}</small>}</Head>}
    <div className="hr-org-scroll"><div className="hr-tree"><OrgNode node={root} depth={0} /></div></div>
  </Panel>
);

export const projectRenderers = {
  'pj-toolbar': PjToolbar, 'pj-overview': PjOverview, 'pj-burndown': PjBurndown, 'pj-workload': PjWorkload, 'pj-board': PjBoard,
  'pj-backlog': PjBacklog, 'pj-task': PjTask, 'pj-checklist': PjChecklist, 'pj-attachments': PjAttachments, 'pj-comments': PjComments,
  'pj-props': PjProps, 'pj-gantt': PjGantt, 'pj-split': PjSplit, 'pj-projects': PjProjects,
  'hr-people': HrPeople, 'hr-profile': HrProfile, 'hr-approvals': HrApprovals, 'hr-balances': HrBalances, 'hr-calendar': HrCalendar,
  'hr-timesheet': HrTimesheet, 'hr-pipeline': HrPipeline, 'hr-orgchart': HrOrgchart,
};
