// Work block renderers: CRM (cr-) and helpdesk (hd-), see work.mjs. Pattern: src/market.jsx and src/finance.jsx.
// Avatars are real face crops (PEOPLE), company logos are monogram tiles, covers are photos or lucide icons on tinted tiles.
// Every list is a mapped array so the exporter can bind it.
import { icons } from 'lucide-react';
import { Img } from './pic.jsx';
import { FxBackdrop } from './fx.jsx';

const Icon = ({ name }) => { const Component = icons[name]; return Component ? <Component aria-hidden="true" /> : null; };
const Link = ({ href, className, children, ...rest }) => (href ? <a className={className} href={`${href}.html`} {...rest}>{children}</a> : <div className={className} {...rest}>{children}</div>);

const words = name => name.trim().split(/\s+/);
const initials = name => { const w = words(name); return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : w[0].slice(0, 2)).toUpperCase(); };
// Stable hash of a name -> 0-5, picks one of the chart colors for monograms and the initials fallback.
const colorOf = name => [...name].reduce((hash, ch) => (hash * 31 + ch.codePointAt(0)) >>> 0, 7) % 6;

// People -> face crop (public/photos/face/, cropped from portrait-woman / portrait-man / instructor). One person, one face, in every screen of a kit.
// Unknown names fall back to initials on a tinted circle. `byInitials` serves blocks that only carry initials (the project board).
export const PEOPLE = {
  // CRM
  'Trần Minh Châu': 'woman-08', 'Nguyễn Bảo Ngọc': 'woman-06', 'Phạm Thu Hà': 'teacher-03', 'Lê Hoàng Nam': 'man-08', 'Võ Đức Anh': 'man-09',
  'Bùi Thanh Thảo': 'woman-01', 'Cao Mỹ Dung': 'woman-09', 'Chu Bảo Trâm': 'woman-10', 'Hồ Ngọc Diệp': 'woman-04', 'Nguyễn Hải Yến': 'woman-07',
  'Ngô Lan Anh': 'woman-12', 'Phan Khánh Vy': 'woman-11', 'Đinh Thị Lan Hương': 'teacher-08', 'Đặng Thùy Dương': 'teacher-01',
  'Lý Quang Minh': 'man-10', 'Lương Văn Sơn': 'man-03', 'Mai Quốc Hùng': 'teacher-05', 'Phạm Quốc Bảo': 'man-02', 'Trương Văn Khoa': 'teacher-07',
  'Tạ Minh Triết': 'man-05', 'Vũ Anh Tuấn': 'man-04',
  // Helpdesk
  'Lê Thu Trang': 'woman-08', 'Vũ Hải Yến': 'woman-12', 'Ngô Bảo Châu': 'woman-01', 'Phan Ngọc Hân': 'woman-09', 'Trịnh Phương Linh': 'woman-04', 'Đỗ Mai Anh': 'woman-06',
  'Nguyễn An Bình': 'man-08', 'Trần Gia Khánh': 'man-09', 'Hoàng Gia Huy': 'man-10', 'Lâm Quốc Việt': 'man-03', 'Mai Thanh Tùng': 'teacher-05',
  'Phạm Duy Tân': 'man-02', 'Vũ Hoài Nam': 'man-05', 'Đinh Thế Anh': 'man-04',
  // Project ("Nhịp")
  'Bảo Châu': 'woman-08', 'Lan Anh': 'woman-06', 'Thu Hà': 'woman-01', 'Minh Quân': 'man-08', 'Tuấn Kiệt': 'man-10', 'Đức Anh': 'man-03',
  // HR ("Nhân Hòa")
  'Hoàng Mai Phương': 'woman-01', 'Võ Ngọc Anh': 'woman-06', 'Đặng Gia Hân': 'woman-09', 'Lý Bảo Ngọc': 'woman-10', 'Phạm Thị Yến': 'woman-04',
  'Trần Ngọc Diệp': 'teacher-03', 'Võ Thị Mai': 'teacher-08', 'Lâm Bích Ngọc': 'woman-07', 'Phan Thu Hiền': 'woman-12', 'Vương Tú Anh': 'woman-11',
  'Đinh Khánh Linh': 'woman-03', 'Hồ Thanh Bình': 'teacher-01',
  'Trần Minh Khoa': 'man-08', 'Ngô Đức Long': 'man-09', 'Bùi Thanh Tùng': 'man-03', 'Đỗ Văn Hiếu': 'teacher-06', 'Lê Thanh Sơn': 'teacher-05',
  'Nguyễn Thế Vinh': 'teacher-07', 'Phạm Hoàng Nam': 'man-10', 'Đặng Quốc Huy': 'man-05', 'Kiều Đức Mạnh': 'man-04', 'Mai Văn Toàn': 'man-06',
  'Nguyễn Hoài Nam': 'man-11', 'Trịnh Quang Vinh': 'man-12', 'Đoàn Minh Triết': 'man-01',
};
const byInitials = { BC: 'woman-08', LA: 'woman-06', TH: 'woman-01', MQ: 'man-08', TK: 'man-10', 'ĐA': 'man-03' };
export const faceOf = (name, ini) => { const face = name ? PEOPLE[name] : byInitials[ini]; return face && `face/${face}.webp`; };

export const Avatar = ({ name, size = 'md', ring }) => {
  const face = faceOf(name);
  return (
    <span className={`wk-av${face ? ' has-photo' : ''}`} data-size={size} data-c={colorOf(name)} data-ring={ring ? 'true' : undefined} data-i={initials(name)} title={name} role="img" aria-label={name}>
      {face && <Img image={face} alt="" />}
    </span>
  );
};
// Company logo: monogram tile (initials of the last two words), color from a hash of the name. No emoji, no photo.
const monogram = name => { const w = words(name); return (w.length > 1 ? w[w.length - 2][0] + w[w.length - 1][0] : w[0].slice(0, 2)).toUpperCase(); };
export const Mono = ({ name, size = 'md' }) => <span className="wk-mono" data-size={size} data-c={colorOf(name)} data-m={monogram(name)} aria-hidden="true" />;
// Lucide icon on a soft tinted tile (categories, articles, deals without a company logo).
export const IconTile = ({ icon, tone = 'accent', className = '' }) => <span data-image={tone} className={`tile ${className}`} aria-hidden="true"><Icon name={icon} /></span>;
const Owner = ({ name }) => <span className="wk-owner"><Avatar name={name} size="xs" /><span>{words(name).slice(-1)[0]}</span></span>;
const Chip = ({ children, tone = 'neutral' }) => <span className="wk-chip" data-tone={tone}>{children}</span>;
const Panel = ({ children, className = '' }) => <section data-slot="card" className={`wk-panel ${className}`}>{children}</section>;
const Head = ({ icon, hue = 'blue', title, range, link }) => (
  <div className="panel-head px-4">
    <div className="panel-title">
      {icon && <span className="hue-chip" data-hue={hue}><Icon name={icon} /></span>}
      <div><h3>{title}</h3></div>
    </div>
    {range && <span className="range-select">{range}</span>}
    {link && <span className="link">{link}<Icon name="ChevronRight" /></span>}
  </div>
);
const Toolbar = ({ search, filters, primary }) => (search || filters || primary) ? (
  <div className="wk-toolbar">
    {search && <div className="wk-search"><Icon name="Search" /><span>{search}</span></div>}
    {filters?.map(filter => <span key={filter} className="wk-filter">{filter}<Icon name="ChevronDown" /></span>)}
    {primary && <span className="wk-btn" data-primary="true"><Icon name="Plus" />{primary}</span>}
  </div>
) : null;

/* ---------------- CRM ---------------- */
export const CrKanban = ({ title, summary, filters, primary, columns }) => (
  <section className="cr-board-wrap">
    {(title || filters || primary) && (
      <div className="cr-board-bar">
        <div>{title && <h2>{title}</h2>}{summary && <p>{summary}</p>}</div>
        <div className="cr-board-tools">
          {filters?.map((filter, index) => <span key={filter} className="wk-filter" data-on={index === 0}>{filter}</span>)}
          {primary && <span className="wk-btn" data-primary="true"><Icon name="Plus" />{primary}</span>}
        </div>
      </div>
    )}
    <div className="cr-board" style={{ '--cols': columns.length }}>
      {columns.map(column => (
        <div key={column.label} className="cr-col" data-hue={column.hue} data-over={column.drop ? 'true' : undefined}>
          <header>
            <i className="cr-dot" />
            <b>{column.label}</b>
            <span className="cr-count">{column.count ?? column.cards.length}</span>
            <span className="cr-col-add"><Icon name="Plus" /></span>
          </header>
          <p className="cr-col-total">{column.total}</p>
          <div className="cr-cards">
            {column.cards.map(card => (
              <Link key={card.company + card.deal} href={card.href} className="cr-card" data-lifted={card.lifted ? 'true' : undefined}>
                <span className="cr-grip" aria-hidden="true"><Icon name="GripVertical" /></span>
                <div className="cr-card-top">
                  <Mono name={card.company} />
                  <div><b>{card.company}</b><small>{card.deal}</small></div>
                </div>
                <div className="cr-card-value"><strong>{card.value}</strong>{card.tag && <Chip>{card.tag}</Chip>}</div>
                <div className="cr-card-foot">
                  <Owner name={card.owner} />
                  {card.due && <span className="cr-due" data-tone={card.dueTone ?? 'neutral'}><Icon name="Clock" />{card.due}</span>}
                  {card.prob !== undefined && <em className="cr-pct" title="Xác suất thắng"><span>{card.prob}</span>%</em>}
                </div>
                {card.prob !== undefined && <i className="cr-bar" style={{ '--p': card.prob }} aria-hidden="true" />}
              </Link>
            ))}
            {column.drop && <div className="cr-drop"><Icon name="ArrowDown" />{column.drop}</div>}
            {column.cards.length === 0 && !column.drop && <div className="cr-empty-col"><Icon name="Layers" />{column.empty ?? 'Chưa có deal'}</div>}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const CrFunnel = ({ title, icon, hue, range, stages }) => {
  const top = Math.max(...stages.map(stage => stage.count)) || 1;
  return (
    <Panel>
      <Head icon={icon} hue={hue} title={title} range={range} />
      <ol className="cr-funnel px-4">
        {stages.map((stage, index) => (
          <li key={stage.label} style={{ '--w': `${Math.max(18, (stage.count / top) * 100)}%`, '--i': index }}>
            <span className="cr-fn-label">{stage.label}</span>
            <span className="cr-fn-track"><i><b>{stage.count}</b></i></span>
            <span className="cr-fn-num"><b>{stage.value}</b>{stage.rate && <small>{stage.rate}</small>}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
};

export const CrTimeline = ({ title, icon, hue, range, filters, composer, items }) => (
  <Panel>
    <Head icon={icon} hue={hue} title={title} range={range} />
    {filters && <div className="wk-pills px-4">{filters.map((filter, index) => <span key={filter} data-on={index === 0}>{filter}</span>)}</div>}
    {composer && <div className="cr-composer px-4"><div><Icon name="Pencil" /><span>{composer}</span></div><span className="wk-btn">Lưu</span></div>}
    <ol className="cr-timeline px-4">
      {items.map(item => (
        <li key={item.title + item.when} data-tone={item.tone ?? 'accent'} data-day={item.day ? 'true' : undefined}>
          {item.day && <p className="cr-day">{item.day}</p>}
          <span className="cr-tl-dot"><Icon name={item.icon} /></span>
          <div className="cr-tl-body">
            <p className="cr-tl-head"><em>{item.type}</em><time>{item.when}</time></p>
            <b>{item.title}</b>
            {item.body && <p className="cr-tl-text">{item.body}</p>}
            <p className="cr-tl-meta"><Avatar name={item.who} size="xs" /><span>{item.who}</span>{item.tag && <Chip tone="accent">{item.tag}</Chip>}</p>
          </div>
        </li>
      ))}
    </ol>
  </Panel>
);

export const CrStageBar = ({ stages, current, note }) => (
  <Panel className="cr-stagebar">
    <ol>
      {stages.map((stage, index) => (
        <li key={stage.label} data-state={index < current ? 'done' : index === current ? 'current' : 'todo'}>
          <span className="cr-chevron">{index < current && <Icon name="Check" />}{stage.label}</span>
          {stage.days && <small>{stage.days}</small>}
        </li>
      ))}
    </ol>
    {note && <p className="cr-stage-note"><Icon name="Info" />{note}</p>}
  </Panel>
);

export const CrWeek = ({ title, icon, hue, range, legend, days }) => (
  <Panel>
    <Head icon={icon} hue={hue} title={title} range={range} />
    {legend && <ul className="wk-legend px-4">{legend.map(item => <li key={item.label} data-tone={item.tone}><i />{item.label}</li>)}</ul>}
    <div className="cr-week px-4">
      {days.map(day => (
        <section key={day.label} data-today={day.today ? 'true' : undefined}>
          <header><span>{day.label}</span><b>{day.date}</b></header>
          <ul>
            {day.events.map(event => (
              <li key={event.time + event.title} data-tone={event.tone ?? 'accent'}>
                <time><Icon name={event.icon} />{event.time}</time>
                <b>{event.title}</b>
                {event.who && <small>{event.who}</small>}
              </li>
            ))}
            {day.events.length === 0 && <li className="cr-free">Trống lịch</li>}
          </ul>
        </section>
      ))}
    </div>
  </Panel>
);

export const CrTasks = ({ title, icon, hue, range, link, items }) => (
  <Panel className="cr-task-panel">
    <Head icon={icon} hue={hue} title={title} range={range} link={link} />
    <ul className="cr-tasks">
      {items.map(item => (
        <li key={item.title + item.who} data-done={item.done ? 'true' : undefined}>
          <span className="cr-check" data-checked={item.done ? 'true' : 'false'}>{item.done && <Icon name="Check" />}</span>
          <div><b>{item.title}</b>{item.meta && <small>{item.meta}</small>}</div>
          {item.tag && <Chip>{item.tag}</Chip>}
          <span className="cr-due" data-tone={item.dueTone ?? 'neutral'}>{item.due}</span>
          <Avatar name={item.who} size="xs" />
        </li>
      ))}
    </ul>
  </Panel>
);

export const CrProfile = ({ name, role, company, status, statusTone = 'success', tags = [], actions, facts, stats = [] }) => (
  <Panel className="cr-profile">
    <div className="cr-pf-main">
      <Avatar name={name} size="xl" ring />
      <div className="cr-pf-id">
        <h2>{name}</h2>
        <p>{role}{company && <> · <span className="cr-pf-co"><Mono name={company} size="xs" /><b>{company}</b></span></>}</p>
        <div className="cr-pf-tags"><Chip tone={statusTone}>{status}</Chip>{tags.map(tag => <Chip key={tag}>{tag}</Chip>)}</div>
      </div>
      <div className="cr-pf-actions">{actions.map((item, index) => <span key={item.label} className="wk-btn" data-primary={index === 0 ? 'true' : undefined}>{item.icon && <Icon name={item.icon} />}{item.label}</span>)}</div>
    </div>
    <div className="cr-pf-body">
      <dl className="cr-facts">{facts.map(fact => <div key={fact.label}><dt><Icon name={fact.icon} />{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
      {stats.length > 0 && <ul className="cr-pf-stats">{stats.map(stat => <li key={stat.label}><b>{stat.value}</b><small>{stat.label}</small></li>)}</ul>}
    </div>
  </Panel>
);

export const CrLeads = ({ tabs, active = 0, search, primary, convert, dismiss, rows }) => (
  <Panel className="cr-leads-panel">
    <div className="wk-tabs px-4">{tabs.map((tab, index) => <span key={tab.label} data-on={index === active}>{tab.label}<em>{tab.count}</em></span>)}</div>
    <Toolbar search={search} primary={primary} />
    <ul className="cr-leads">
      {rows.map(row => (
        <li key={row.name + row.company}>
          <Avatar name={row.name} />
          <Link href={row.href} className="cr-lead-id"><b>{row.name}</b><small>{row.company}</small></Link>
          <span className="wk-src"><Icon name={row.sourceIcon} />{row.source}</span>
          <p className="cr-lead-signal">{row.signal}</p>
          <span className="cr-score" data-band={row.score >= 75 ? 'hot' : row.score >= 50 ? 'warm' : 'cold'}>
            <i style={{ '--p': row.score }}><b>{row.score}</b></i><em>{row.band}</em>
          </span>
          <time>{row.time}</time>
          <span className="cr-lead-actions"><span className="wk-btn" data-primary="true">{convert}</span><span className="wk-btn" data-ghost="true">{dismiss}</span></span>
        </li>
      ))}
    </ul>
  </Panel>
);

export const CrDealList = ({ title, icon, hue, range, link, items }) => (
  <Panel className="cr-deal-panel">
    <Head icon={icon} hue={hue} title={title} range={range} link={link} />
    <ul className="cr-deals">
      {items.map(item => (
        <li key={item.company + item.deal}>
          {item.icon ? <IconTile icon={item.icon} tone={item.tone} className="cr-deal-art" /> : <Mono name={item.company} size="lg" />}
          <Link href={item.href} className="cr-deal-id"><b>{item.company}</b><small>{item.deal}</small></Link>
          <Chip tone={item.stageTone ?? 'accent'}>{item.stage}</Chip>
          <div className="cr-deal-val"><strong>{item.value}</strong><span className="cr-prob"><i style={{ '--p': item.prob }} /><em><span>{item.prob}</span>%</em></span></div>
          <Avatar name={item.owner} size="xs" />
        </li>
      ))}
    </ul>
  </Panel>
);

export const CrContacts = ({ search, filters, primary, columns, rows, footer }) => (
  <Panel className="wk-table-panel">
    <Toolbar search={search} filters={filters} primary={primary} />
    <div className="wk-scroll">
      <table className="wk-table">
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.email}>
              <td><Link href={row.href} className="wk-person"><Avatar name={row.name} /><span><b>{row.name}</b><small>{row.email}</small></span></Link></td>
              <td>{row.company}</td>
              <td><Owner name={row.owner} /></td>
              <td><span className="wk-tags">{row.tags.map(tag => <Chip key={tag}>{tag}</Chip>)}</span></td>
              <td className="wk-muted">{row.last}</td>
              <td><Chip tone={row.statusTone ?? 'neutral'}>{row.status}</Chip></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {footer && <p className="wk-foot">{footer}</p>}
  </Panel>
);

/* ---------------- Helpdesk ---------------- */
const SlaMeter = ({ sla }) => (
  <span className="hd-sla-meter" data-state={sla.state}><i style={{ '--p': sla.pct }} /><em>{sla.label}</em></span>
);

export const HdTickets = ({ compact, search, primary, tabs, active = 0, columns, rows }) => (
  <Panel className="hd-list" >
    <div className="wk-tabs px-4">{tabs.map((tab, index) => <span key={tab.label} data-on={index === active}>{tab.label}<em>{tab.count}</em></span>)}</div>
    <Toolbar search={search} primary={primary} />
    {!compact && columns && <div className="hd-cols" aria-hidden="true">{columns.map(column => <span key={column}>{column}</span>)}</div>}
    <ul className="hd-rows" data-compact={compact ? 'true' : undefined}>
      {rows.map(row => (
        <li key={row.id} data-level={row.level} data-selected={row.selected ? 'true' : undefined} data-unread={row.unread ? 'true' : undefined}>
          <Link href={row.href} className="hd-row">
            <span className="hd-chan" title={row.channel}><Icon name={row.channel} /></span>
            <span className="hd-main">
              <b>{row.subject}</b>
              <small><span>{row.id}</span> · {row.who}</small>
            </span>
            <span className="hd-prio" data-level={row.level}><i />{row.priority}</span>
            <Chip tone={row.statusTone ?? 'neutral'}>{row.status}</Chip>
            <SlaMeter sla={row.sla} />
            {row.assignee ? <Owner name={row.assignee} /> : <span className="wk-owner" data-none="true"><span className="wk-av" data-size="xs" data-c="none"><Icon name="UserPlus" /></span><span>Chưa gán</span></span>}
            <time>{row.time}</time>
          </Link>
        </li>
      ))}
    </ul>
  </Panel>
);

export const HdThread = ({ id, subject, status, statusTone = 'accent', meta = [], actions = [], messages, reply, effect }) => (
  <Panel className="hd-thread">
    <header className="hd-th-head" data-effect={effect ? true : undefined}>
      <div>
        <p className="hd-th-id"><span>{id}</span><Chip tone={statusTone}>{status}</Chip></p>
        <h2>{subject}</h2>
        {meta.length > 0 && <p className="hd-th-meta">{meta.map(item => <span key={item}>{item}</span>)}</p>}
      </div>
      <div className="hd-th-actions">{actions.map((item, index) => <span key={item.label} className="wk-btn" data-primary={index === actions.length - 1 ? 'true' : undefined}>{item.icon && <Icon name={item.icon} />}{item.label}</span>)}</div>
      {effect && <FxBackdrop {...effect} className="hd-th-fx" />}
    </header>
    <ol className="hd-msgs">
      {messages.map((msg, index) => msg.kind === 'event' ? (
        <li key={index} className="hd-event"><span>{msg.who}</span><time>{msg.time}</time></li>
      ) : (
        <li key={index} className="hd-msg" data-kind={msg.kind}>
          <Avatar name={msg.who} size="md" />
          <div className="hd-bubble">
            <p className="hd-msg-head"><b>{msg.who}</b>{msg.role && <em>{msg.role}</em>}{msg.kind === 'note' && <span className="hd-lock"><Icon name="Lock" />Ghi chú nội bộ</span>}<time>{msg.time}</time>{msg.channel && <small><Icon name="Mail" />{msg.channel}</small>}</p>
            {msg.paragraphs?.map((paragraph, at) => <p key={at}>{paragraph}</p>)}
            {msg.attachments && <p className="hd-files">{msg.attachments.map(file => <span key={file.name}><Icon name="Paperclip" />{file.name}<small>{file.size}</small></span>)}</p>}
          </div>
        </li>
      ))}
    </ol>
    {reply && (
      <div className="hd-reply">
        <div className="wk-pills">{reply.tabs.map((tab, index) => <span key={tab} data-on={index === 0}>{tab}</span>)}</div>
        <p className="hd-reply-to"><Icon name="Reply" />{reply.to}</p>
        <div className="hd-draft">{reply.draft}</div>
        <div className="hd-canned">{reply.canned.map(item => <span key={item}><Icon name="Zap" />{item}</span>)}</div>
        <div className="hd-reply-foot"><span className="wk-filter">{reply.then}<Icon name="ChevronDown" /></span><span className="wk-btn" data-primary="true"><Icon name="Send" />{reply.send}</span></div>
      </div>
    )}
  </Panel>
);

export const HdSide = ({ requester, propsTitle, props, tagsTitle, tags, sla, relatedTitle, related }) => (
  <Panel className="hd-side">
    <section className="hd-sd-req">
      <Avatar name={requester.name} size="lg" />
      <div><b>{requester.name}</b><small>{requester.email}</small><small>{requester.org}</small></div>
      {requester.stats && <ul>{requester.stats.map(stat => <li key={stat.label}><b>{stat.value}</b><small>{stat.label}</small></li>)}</ul>}
    </section>
    <section>
      <h3>{propsTitle}</h3>
      <dl className="hd-props">{props.map(item => <div key={item.label}><dt>{item.label}</dt><dd data-tone={item.tone ?? 'neutral'}>{item.value}</dd></div>)}</dl>
    </section>
    <section>
      <h3>{tagsTitle}</h3>
      <p className="wk-tags">{tags.map(tag => <Chip key={tag} tone="accent">{tag}</Chip>)}</p>
    </section>
    <section className="hd-sd-sla" data-state={sla.state}>
      <h3>{sla.title}</h3>
      <p className="hd-sd-remaining">{sla.remaining}</p>
      <span className="hd-sla-meter" data-state={sla.state} data-big="true"><i style={{ '--p': sla.pct }} /></span>
      <dl className="hd-props">{sla.rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
    </section>
    {related.length > 0 && (
      <section>
        <h3>{relatedTitle}</h3>
        <ul className="hd-related">{related.map(item => <li key={item.id}><Link href={item.href} className="hd-rel"><span>{item.id}</span><b>{item.title}</b></Link><Chip tone={item.tone ?? 'neutral'}>{item.status}</Chip></li>)}</ul>
      </section>
    )}
  </Panel>
);

export const HdSla = ({ title, icon, hue, range, items }) => (
  <Panel>
    <Head icon={icon} hue={hue} title={title} range={range} />
    <ul className="hd-sla px-4">
      {items.map(item => (
        <li key={item.label} data-state={item.value >= item.target ? 'ok' : item.value >= item.target - 6 ? 'warn' : 'late'}>
          <p>{item.icon && <Icon name={item.icon} />}<span>{item.label}</span><b>{item.display}</b></p>
          <span className="hd-meter"><i style={{ width: `${item.value}%` }} /><s style={{ left: `${item.target}%` }} /></span>
          {item.hint && <small>{item.hint}</small>}
        </li>
      ))}
    </ul>
  </Panel>
);

export const HdLeaderboard = ({ title, icon, hue, range, columns, items }) => (
  <Panel>
    <Head icon={icon} hue={hue} title={title} range={range} />
    <div className="hd-lb-cols" aria-hidden="true"><span /><span /><span>{columns[0]}</span><span>{columns[1]}</span><span>{columns[2]}</span></div>
    <ol className="hd-lb">
      {items.map((item, index) => (
        <li key={item.name} data-rank={index + 1}>
          <span className="hd-rank">{index < 3 ? <Icon name="Trophy" /> : index + 1}</span>
          <div className="hd-lb-who"><Avatar name={item.name} /><span><b>{item.name}</b><small>{item.role}</small></span></div>
          <div className="hd-lb-solved"><b>{item.solved}</b><span className="hd-meter" data-thin="true"><i style={{ width: `${item.share}%` }} /></span></div>
          <span className="hd-lb-num">{item.csat}</span>
          <span className="hd-lb-num">{item.frt}</span>
        </li>
      ))}
    </ol>
  </Panel>
);

export const HdKbSearch = ({ eyebrow, title, description, placeholder, button, popularLabel, popular, image }) => (
  <section className="hd-kb">
    <div className="hd-kb-copy">
      {eyebrow && <em>{eyebrow}</em>}
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="hd-kb-box"><Icon name="Search" /><span>{placeholder}</span><span className="wk-btn" data-primary="true">{button}</span></div>
      <p className="hd-kb-pop"><small>{popularLabel}</small>{popular.map(item => <span key={item}>{item}</span>)}</p>
    </div>
    {image && <div className="hd-kb-art has-photo"><Img image={image} alt="" /></div>}
  </section>
);

export const HdCategories = ({ columns = 3, items }) => (
  <div className="hd-cats" style={{ '--cols': columns }}>
    {items.map(item => (
      <Link key={item.label} href={item.href} className="hd-cat">
        <IconTile icon={item.icon} tone={item.tone} className="hd-cat-art" />
        <b>{item.label}</b><p>{item.description}</p><small>{item.count}</small>
      </Link>
    ))}
  </div>
);

export const HdArticles = ({ title, link, layout = 'list', items }) => (
  <Panel className="hd-articles" >
    {(title || link) && <div className="panel-head px-4"><div className="panel-title"><div><h3>{title}</h3></div></div>{link && <span className="link">{link}<Icon name="ChevronRight" /></span>}</div>}
    <ul data-layout={layout}>
      {items.map(item => (
        <li key={item.title}>
          <Link href={item.href} className="hd-art">
            <IconTile icon={item.icon ?? 'FileText'} tone={item.tone ?? 'accent'} className="hd-art-icon" />
            <span className="hd-art-main">
              <b>{item.title}</b>
              {item.excerpt && <small>{item.excerpt}</small>}
              <span className="hd-art-meta"><Chip>{item.category}</Chip>{item.views && <span><Icon name="Eye" />{item.views}</span>}{item.helpful && <span><Icon name="ThumbsUp" />{item.helpful}</span>}<span>{item.updated}</span></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </Panel>
);

export const HdArticle = ({ crumbs, title, intro, author, updated, readTime, tocTitle, sections, helpful }) => (
  <Panel className="hd-article">
    <article>
      <p className="hd-crumbs">{crumbs.map(item => <span key={item}>{item}</span>)}</p>
      <h1>{title}</h1>
      <p className="hd-byline"><Avatar name={author.name} /><span><b>{author.name}</b><small>{author.role}</small></span><span className="wk-chip"><Icon name="Clock" />{readTime}</span><small>{updated}</small></p>
      {intro && <p className="hd-intro">{intro}</p>}
      {sections.map((section, index) => (
        <section key={section.heading} id={`s${index}`}>
          <h2>{section.heading}</h2>
          {section.paragraphs?.map((paragraph, at) => <p key={at}>{paragraph}</p>)}
          {section.steps && <ol className="hd-steps">{section.steps.map(step => <li key={step}>{step}</li>)}</ol>}
          {section.tip && <aside data-tone={section.tipTone ?? 'accent'}><Icon name="Lightbulb" /><p>{section.tip}</p></aside>}
        </section>
      ))}
      <footer className="hd-vote">
        <b>{helpful.question}</b>
        <span className="wk-btn"><Icon name="ThumbsUp" />{helpful.yes}</span><span className="wk-btn"><Icon name="MessageSquare" />{helpful.no}</span>
        <small>{helpful.note}</small>
      </footer>
    </article>
    <nav className="hd-toc" aria-label={tocTitle}>
      <h3>{tocTitle}</h3>
      <ol>{sections.map((section, index) => <li key={section.heading} data-on={index === 0}>{section.heading}</li>)}</ol>
    </nav>
  </Panel>
);

export const HdRules = ({ search, filters, primary, columns, rows }) => (
  <Panel className="wk-table-panel">
    <Toolbar search={search} filters={filters} primary={primary} />
    <div className="wk-scroll">
      <table className="wk-table">
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.name}>
              <td><span className="hd-rule-name"><b>{row.name}</b><small>{row.description}</small></span></td>
              <td><Chip tone={row.typeTone ?? 'accent'}>{row.type}</Chip></td>
              <td className="hd-flow"><span><Icon name="Zap" />{row.trigger}</span><span><Icon name="ArrowRight" />{row.action}</span></td>
              <td className="wk-muted">{row.runs}</td>
              <td><span className="hd-toggle" data-on={row.on ? 'true' : 'false'}><i />{row.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Panel>
);

export const HdCustomers = ({ search, filters, primary, columns, rows }) => (
  <Panel className="wk-table-panel">
    <Toolbar search={search} filters={filters} primary={primary} />
    <div className="wk-scroll">
      <table className="wk-table">
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.email}>
              <td><Link href={row.href} className="wk-person"><Avatar name={row.name} /><span><b>{row.name}</b><small>{row.email}</small></span></Link></td>
              <td>{row.org}</td>
              <td><Chip tone={row.planTone ?? 'neutral'}>{row.plan}</Chip></td>
              <td className="wk-num">{row.open}</td>
              <td className="wk-num"><span className="hd-csat"><Icon name="Star" />{row.csat}</span></td>
              <td className="wk-muted">{row.last}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Panel>
);

export const workRenderers = {
  'cr-kanban': CrKanban, 'cr-funnel': CrFunnel, 'cr-timeline': CrTimeline, 'cr-stage-bar': CrStageBar, 'cr-week': CrWeek, 'cr-tasks': CrTasks,
  'cr-profile': CrProfile, 'cr-leads': CrLeads, 'cr-deal-list': CrDealList, 'cr-contacts': CrContacts,
  'hd-tickets': HdTickets, 'hd-thread': HdThread, 'hd-side': HdSide, 'hd-sla': HdSla, 'hd-leaderboard': HdLeaderboard, 'hd-kb-search': HdKbSearch,
  'hd-categories': HdCategories, 'hd-articles': HdArticles, 'hd-article': HdArticle, 'hd-rules': HdRules, 'hd-customers': HdCustomers,
};
