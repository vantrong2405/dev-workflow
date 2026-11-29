// Renders the framework-neutral blocks from blocks.mjs. Tokens only: no raw colors, so any theme applies.
import { ArrowUpRight, Check, ChevronDown, Minus, Plus, Search, Star, TrendingDown, TrendingUp, icons } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Label, Pie, PieChart, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { financeRenderers } from './finance.jsx';
import { marketRenderers } from './market.jsx';
import { travelRenderers } from './travel.jsx';
import { consumerRenderers } from './consumer.jsx';
import { workRenderers } from './work.jsx';
import { projectRenderers } from './project.jsx';
import { FxBackdrop, fxRenderers } from './fx.jsx';
import { siteRenderers } from './site.jsx';
import { pressRenderers } from './press.jsx';
import { careRenderers } from './care.jsx';
import { listingRenderers } from './listing.jsx';
import { musicRenderers } from './music.jsx';
import { mediaRenderers } from './media.jsx';
import { lingoRenderers } from './lingo.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const Icon = ({ name, className }) => {
  const Component = icons[name];
  return Component ? <Component aria-hidden="true" className={className} /> : null;
};

// Categorical colors: the ECharts "macarons" palette used by the reference app (see --viz-N in styles.css).
const seriesColors = ['var(--viz-1)', 'var(--viz-2)', 'var(--viz-3)', 'var(--viz-4)', 'var(--viz-5)', 'var(--viz-6)', 'var(--viz-7)', 'var(--viz-8)'];
const seriesColor = (item, index) => (item.hue ? `var(--series-${item.hue}, var(--${item.hue}))` : seriesColors[index % seriesColors.length]);
const dense = () => document.documentElement.dataset.style === 'dense';

function Tile({ icon, tone = 'accent', className = '' }) {
  return (
    <div data-image={tone} className={`tile ${className}`}>
      <Icon name={icon} className="size-1/3 min-w-5 max-w-14" />
    </div>
  );
}

function HueChip({ icon, hue = 'blue', small }) {
  return icon ? <span className={`hue-chip ${small ? 'small' : ''}`} data-hue={hue}><Icon name={icon} /></span> : null;
}

// Card header used by every panel: optional tinted chip, title, legend dots, range selector.
function PanelHeader({ icon, hue, title, description, range, legend, className = '' }) {
  if (!title) return null;
  return (
    <div className={`panel-head ${className}`}>
      <div className="panel-title">
        <HueChip icon={icon} hue={hue} />
        <div><h3>{title}</h3>{description && <p>{description}</p>}</div>
      </div>
      {(legend || range) && (
        <div className="panel-tools">
          {legend && <ul className="legend-dots">{legend.map(item => <li key={item.label} data-hue={item.hue}><i />{item.label}</li>)}</ul>}
          {range && <span className="range-select"><Icon name="Calendar" />{range}<ChevronDown aria-hidden="true" /></span>}
        </div>
      )}
    </div>
  );
}

const Watermark = ({ icon, hue }) => icon ? <span className="watermark" data-hue={hue ?? 'blue'}><Icon name={icon} /></span> : null;

function Actions({ actions }) {
  return actions?.length ? (
    <div className="flex flex-wrap gap-2">
      {actions.map(({ label, icon, variant }, index) => (
        <Button key={index} variant={variant === 'primary' || (!variant && index === actions.length - 1) ? 'default' : variant ?? 'outline'}>
          {icon && <Icon name={icon} />}{label}
        </Button>
      ))}
    </div>
  ) : null;
}

function Stars({ value, reviews }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <span className="inline-flex" aria-label={`${value} / 5`}>
        {[1, 2, 3, 4, 5].map(n => <Star key={n} aria-hidden="true" className={`size-3.5 ${n <= Math.round(value) ? 'fill-[var(--warning-fill)] text-[var(--warning-fill)]' : 'text-border'}`} />)}
      </span>
      <span>{value}{reviews !== undefined && <> (<span>{reviews}</span>)</>}</span>
    </span>
  );
}

const Heading = ({ title, description, actions, effect }) => (
  <header className="screen-heading" data-effect={effect ? true : undefined}>
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {effect && <FxBackdrop {...effect} className="heading-fx" />}
    <Actions actions={actions} />
  </header>
);

const Hero = ({ eyebrow, title, description, primary, secondary, icon = 'ShoppingBag', tone = 'accent', effect }) => (
  <section data-image={tone} className="hero" data-effect={effect ? true : undefined}>
    {effect && <FxBackdrop {...effect} className="hero-fx" />}
    <div className="hero-copy">
      {eyebrow && <Badge variant="secondary" className="hero-eyebrow">{eyebrow}</Badge>}
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="flex flex-wrap gap-2">
        {primary && <Button size="lg">{primary}</Button>}
        {secondary && <Button size="lg" variant="outline">{secondary}</Button>}
      </div>
    </div>
    <Icon name={icon} className="hero-art" />
  </section>
);

const Chips = ({ items, active = 0 }) => (
  <div className="chips" role="list">
    {items.map((item, index) => <span role="listitem" key={item} data-active={index === active}>{item}</span>)}
  </div>
);

const Tabs = ({ items, active = 0 }) => (
  <div className="tabs-strip" role="tablist">
    {items.map((item, index) => <span role="tab" aria-selected={index === active} key={item}>{item}</span>)}
  </div>
);

const Stats = ({ items, variant = 'tile' }) => (
  <div className="stats-grid" data-variant={variant} style={{ '--cols': items.length }}>
    {items.map(({ label, value, trend, hint, badge, icon, tone = 'neutral', hue, effect }) => (
      variant === 'tile' ? (
        <Card key={label} className="stat-tile gap-0 py-0 shadow-none" data-hue={hue ?? 'blue'}>
          <Watermark icon={icon} hue={hue} />
          {effect && <FxBackdrop {...effect} className="stat-tile-effect" />}
          <CardContent className="p-3">
            <div className="tile-head"><HueChip icon={icon} hue={hue} /><span>{label}</span></div>
            <b className="tile-value">{value}</b>
            {(badge || trend) && <span className="tile-badge" data-hue={hue ?? 'blue'}>{badge ?? trend}</span>}
          </CardContent>
        </Card>
      ) : (
        <Card key={label} className="stat gap-2 py-4 shadow-none" data-tone={tone}>
          <CardHeader className="gap-1 px-4">
            <CardDescription className="flex items-center justify-between gap-2">
              {label}{icon && <span className="stat-icon"><Icon name={icon} /></span>}
            </CardDescription>
            <CardTitle className="stat-value">{value}</CardTitle>
          </CardHeader>
          {(trend || hint) && (
            <CardContent className="flex items-center gap-2 px-4 text-xs text-muted-foreground">
              {trend && (
                <Badge variant="outline" className="metric-trend" data-tone={trend.startsWith('-') ? 'warning' : 'success'}>
                  {trend.startsWith('-') ? <TrendingDown aria-hidden="true" /> : <TrendingUp aria-hidden="true" />}{trend}
                </Badge>
              )}
              {hint}
            </CardContent>
          )}
        </Card>
      )
    ))}
  </div>
);

function ChartBlock({ title, description, kind, series, data, icon, hue, range, legend: dots, center, stacked }) {
  const showLegend = !dots;
  const config = Object.fromEntries(series.map((item, index) => [item.key, { label: item.label, color: seriesColor(item, index) }]));
  const x = Object.keys(data[0]).find(key => !series.some(item => item.key === key)) ?? 'name';
  return (
    <Card className="panel-card gap-3 py-4 shadow-none" data-hue={hue}>
      <Watermark icon={icon} hue={hue} />
      <PanelHeader icon={icon} hue={hue} title={title} description={description} range={range} legend={dots} className="px-4" />
      <CardContent className="px-4">
        {kind === 'donut' ? (
          <div className="donut-wrap">
            <ChartContainer config={Object.fromEntries(data.map((item, index) => [item[x], { label: String(item[x]), color: seriesColors[index % seriesColors.length] }]))} className="donut">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Pie data={data} dataKey={series[0].key} nameKey={x} innerRadius="58%" outerRadius="94%" paddingAngle={3} cornerRadius={6} strokeWidth={0} isAnimationActive={false}>
                  {data.map((item, index) => <Cell key={item[x]} fill={seriesColors[index % seriesColors.length]} />)}
                  {center && (
                    <Label content={({ viewBox }) => viewBox && 'cx' in viewBox && (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} y={viewBox.cy - 7} className="donut-center-label">{center.label}</tspan>
                        <tspan x={viewBox.cx} y={viewBox.cy + 9} className="donut-center-value">{center.value}</tspan>
                      </text>
                    )} />
                  )}
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="donut-legend">
              {data.map((item, index) => (
                <li key={item[x]}><i /><span>{item[x]}</span><b>{item[series[0].key]}%</b></li>
              ))}
            </ul>
          </div>
        ) : (
          <ChartContainer config={config} className="block-chart">
            {kind === 'area' ? (
              <AreaChart data={data} accessibilityLayer margin={{ left: -20, right: 5 }}>
                <defs>
                  {series.map(({ key }) => (
                    <linearGradient key={key} id={`g-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={dense() ? 0.8 : 0.5} />
                      <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={dense() ? 0.1 : 0.04} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis dataKey={x} tickLine={false} axisLine={false} tickMargin={6} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                {showLegend && series.length > 1 && <ChartLegend content={<ChartLegendContent />} />}
                {series.map(({ key }) => <Area key={key} dataKey={key} type="monotone" fill={`url(#g-${key})`} stroke={`var(--color-${key})`} strokeWidth={2} isAnimationActive={false} />)}
              </AreaChart>
            ) : (
              <BarChart data={data} accessibilityLayer margin={{ left: -20, right: 5 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey={x} tickLine={false} axisLine={false} tickMargin={6} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                {showLegend && series.length > 1 && <ChartLegend content={<ChartLegendContent />} />}
                {series.map(({ key }, index) => <Bar key={key} dataKey={key} fill={`var(--color-${key})`} stackId={stacked ? 'a' : undefined} radius={stacked ? (index === series.length - 1 ? [6, 6, 0, 0] : 0) : [4, 4, 0, 0]} isAnimationActive={false} />)}
              </BarChart>
            )}
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

function TableBlock({ title, icon, hue, range, legend, search, filters, primary, columns, rows, statusColumn, statusTones = {}, amountColumn, rowAction }) {
  return (
    <Card className="record-list gap-0 py-0 shadow-none">
      {title && <PanelHeader icon={icon} hue={hue} title={title} range={range} legend={legend} className="px-3 pt-3" />}
      {(search || filters || primary) && (
        <div className="record-toolbar">
          <div className="record-filters">
            {search && (
              <div className="record-search">
                <Search aria-hidden="true" />
                <Input type="search" readOnly aria-label={search} placeholder={search} />
              </div>
            )}
            {filters?.map(filter => <Button key={filter} variant="outline">{filter}<ChevronDown aria-hidden="true" /></Button>)}
          </div>
          {primary && <Actions actions={[{ ...primary, variant: 'primary' }]} />}
        </div>
      )}
      <Table className="record-table">
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => <TableHead key={column} scope="col" className={index === amountColumn ? 'text-right' : ''}>{column}</TableHead>)}
            {rowAction && <TableHead scope="col" aria-label={rowAction} />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {row.map((cell, index) => (
                <TableCell key={index} className={index === amountColumn ? 'text-right tabular-nums font-medium' : ''}>
                  {index === statusColumn ? <Badge variant="secondary" className="status" data-tone={statusTones[cell] ?? 'neutral'}>{cell}</Badge> : cell}
                </TableCell>
              ))}
              {rowAction && <TableCell className="record-action"><Button variant="ghost" size="sm">{rowAction}<ArrowUpRight aria-hidden="true" /></Button></TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

const Products = ({ title, link, columns, items }) => (
  <section className="products">
    {(title || link) && <header className="section-head"><h2>{title}</h2>{link && <span className="link">{link}<ArrowUpRight aria-hidden="true" /></span>}</header>}
    <div className="product-grid" style={{ '--cols': columns }}>
      {items.map(({ name, price, oldPrice, rating, reviews, badge, icon, tone, category }) => (
        <Card key={name} className="product gap-0 overflow-hidden py-0 shadow-none">
          <div className="product-media">
            <Tile icon={icon} tone={tone} className="product-tile" />
            {badge && <Badge className="product-badge">{badge}</Badge>}
            <span className="product-fav" aria-hidden="true"><Icon name="Heart" /></span>
          </div>
          <CardContent className="grid gap-1.5 p-3">
            {category && <small className="text-muted-foreground">{category}</small>}
            <h3 className="product-name">{name}</h3>
            {rating !== undefined && <Stars value={rating} reviews={reviews} />}
            <p className="product-price"><b>{price}</b>{oldPrice && <s>{oldPrice}</s>}</p>
            <Button size="sm" className="w-full"><Icon name="ShoppingCart" />Thêm vào giỏ</Button>
          </CardContent>
        </Card>
      ))}
    </div>
  </section>
);

const Facets = ({ groups, price }) => (
  <Card className="facets gap-4 py-4 shadow-none">
    {groups.map(group => (
      <div key={group.title} className="facet-group px-4">
        <h3>{group.title}</h3>
        {group.options.map(option => (
          <label key={option.label} className="facet-option">
            <span className="check" data-checked={Boolean(option.checked)}>{option.checked && <Check aria-hidden="true" />}</span>
            <span>{option.label}</span>{option.count !== undefined && <em>{option.count}</em>}
          </label>
        ))}
      </div>
    ))}
    {price && (
      <div className="facet-group px-4">
        <h3>{price.title}</h3>
        <div className="range"><i style={{ left: `${price.from}%`, right: `${100 - price.to}%` }} /><b style={{ left: `${price.from}%` }} /><b style={{ left: `${price.to}%` }} /></div>
        <p className="range-labels"><span>{price.min}</span><span>{price.max}</span></p>
      </div>
    )}
  </Card>
);

const ProductDetail = ({ name, price, oldPrice, rating, reviews, description, icon, tone, badge, options = [], specs = [], primary, secondary, perks = [] }) => (
  <div className="detail-product">
    <div className="gallery">
      <Tile icon={icon} tone={tone} className="gallery-main" />
      <div className="gallery-thumbs">{[0, 1, 2, 3].map(n => <Tile key={n} icon={icon} tone={tone} className={`thumb ${n === 0 ? 'on' : ''}`} />)}</div>
    </div>
    <div className="detail-info">
      {badge && <Badge variant="secondary" className="status" data-tone="accent">{badge}</Badge>}
      <h1>{name}</h1>
      <Stars value={rating} reviews={reviews} />
      <p className="product-price big"><b>{price}</b>{oldPrice && <s>{oldPrice}</s>}</p>
      <p className="text-muted-foreground">{description}</p>
      {options.map(option => (
        <div key={option.label} className="option">
          <h3>{option.label}</h3>
          <div className="option-values">{option.values.map((value, index) => <span key={value} data-active={index === option.selected}>{value}</span>)}</div>
        </div>
      ))}
      <div className="buy-row">
        <div className="qty"><Minus aria-hidden="true" /><b>1</b><Plus aria-hidden="true" /></div>
        <Button size="lg" className="flex-1">{primary}</Button>
        {secondary && <Button size="lg" variant="outline">{secondary}</Button>}
      </div>
      {perks.length > 0 && <ul className="perks">{perks.map(perk => <li key={perk}><Check aria-hidden="true" />{perk}</li>)}</ul>}
      {specs.length > 0 && <dl className="detail-fields spec-list">{specs.map(spec => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}</dl>}
    </div>
  </div>
);

const Cart = ({ title, lines }) => (
  <Card className="gap-0 py-0 shadow-none">
    {title && <CardHeader className="border-b px-4 py-3"><CardTitle>{title}</CardTitle></CardHeader>}
    <ul className="cart-lines">
      {lines.map(line => (
        <li key={line.name}>
          <Tile icon={line.icon} tone={line.tone} className="cart-thumb" />
          <div className="cart-info"><b>{line.name}</b>{line.variant && <small>{line.variant}</small>}<span>{line.price}</span></div>
          <div className="qty"><Minus aria-hidden="true" /><b>{line.qty}</b><Plus aria-hidden="true" /></div>
          <strong className="cart-total">{line.total}</strong>
        </li>
      ))}
    </ul>
  </Card>
);

const Summary = ({ title, rows, coupon, note, cta }) => (
  <Card className="summary gap-3 py-4 shadow-none">
    <CardHeader className="px-4"><CardTitle>{title}</CardTitle></CardHeader>
    <CardContent className="grid gap-3 px-4">
      {coupon && <div className="coupon"><Input readOnly placeholder={coupon} aria-label={coupon} /><Button variant="outline">Áp dụng</Button></div>}
      <dl className="summary-rows">
        {rows.map(row => <div key={row.label} data-strong={Boolean(row.strong)} data-tone={row.tone ?? 'neutral'}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
      </dl>
      <Button size="lg" className="w-full">{cta}</Button>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </CardContent>
  </Card>
);

const Steps = ({ items, current }) => (
  <ol className="steps">
    {items.map((item, index) => (
      <li key={item} data-state={index < current ? 'done' : index === current ? 'current' : 'todo'}>
        <span>{index < current ? <Check aria-hidden="true" /> : index + 1}</span>{item}
      </li>
    ))}
  </ol>
);

const Fields = ({ title, description, columns = 1, fields, actions, icon, hue, range, legend }) => (
  <Card className="panel-card gap-4 py-4 shadow-none" data-hue={hue}>
    <PanelHeader icon={icon} hue={hue} title={title} description={description} range={range} legend={legend} className="px-4" />
    <CardContent className="field-grid px-4" style={{ '--cols': columns }}>
      {fields.map(({ label, kind, value, placeholder, options, hint, error, span }) => (
        <div key={label} className="field-item" data-invalid={Boolean(error)} style={{ gridColumn: span === 2 ? '1 / -1' : undefined }}>
          {kind === 'check' ? (
            <label className="facet-option"><span className="check" data-checked="true"><Check aria-hidden="true" /></span><span>{label}</span></label>
          ) : (
            <>
              <label>{label}</label>
              {kind === 'textarea' ? <div className="fake-input tall">{value ?? <em>{placeholder}</em>}</div>
                : kind === 'select' ? <div className="fake-input">{value ?? options?.[0]}<ChevronDown aria-hidden="true" /></div>
                : <div className="fake-input">{value ?? <em>{placeholder}</em>}</div>}
              {error ? <small className="error-text">{error}</small> : hint && <small>{hint}</small>}
            </>
          )}
        </div>
      ))}
    </CardContent>
    {actions && <div className="px-4"><Actions actions={actions} /></div>}
  </Card>
);

const ProgressList = ({ title, description, items, icon, hue, range, legend }) => (
  <Card className="panel-card gap-3 py-4 shadow-none" data-hue={hue}>
    <Watermark icon={icon} hue={hue} />
    <PanelHeader icon={icon} hue={hue} title={title} description={description} range={range} legend={legend} className="px-4" />
    <CardContent className="grid gap-4 px-4">
      {items.map(({ label, value, max, display, hint, icon }) => {
        const ratio = value / max;
        return (
          <div key={label} className="budget" data-tone={ratio >= 1 ? 'error' : ratio >= 0.85 ? 'warning' : 'accent'}>
            <p>{icon && <Icon name={icon} />}<span>{label}</span><b>{display}</b></p>
            <Progress value={Math.min(100, ratio * 100)} aria-label={label} />
            {hint && <small>{hint}</small>}
          </div>
        );
      })}
    </CardContent>
  </Card>
);

const Activity = ({ title, link, items, icon, hue, range, legend }) => (
  <Card className="panel-card gap-2 py-4 shadow-none" data-hue={hue}>
    <Watermark icon={icon} hue={hue} />
    <PanelHeader icon={icon} hue={hue} title={title} range={range} legend={legend} className="px-4" />
    {link && <span className="link panel-link">{link}</span>}
    <ul className="activity">
      {items.map(item => (
        <li key={item.title + item.meta}>
          <Tile icon={item.icon} tone={item.tone ?? 'accent'} className="activity-icon" />
          <div><b>{item.title}</b><small>{item.meta}</small></div>
          {item.amount && <strong data-tone={item.amountTone ?? 'neutral'} className="activity-amount">{item.amount}</strong>}
        </li>
      ))}
    </ul>
  </Card>
);

const Kv = ({ title, items, icon, hue, range, legend }) => (
  <Card className="panel-card gap-2 py-4 shadow-none" data-hue={hue}>
    <Watermark icon={icon} hue={hue} />
    <PanelHeader icon={icon} hue={hue} title={title} range={range} legend={legend} className="px-4" />
    <dl className="detail-fields px-4">{items.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
  </Card>
);

const Empty = ({ icon = 'Inbox', title, description, action, effect }) => (
  <Card className="empty-block gap-2 py-12 shadow-none" data-effect={effect ? true : undefined}>
    {effect ? <FxBackdrop {...effect} className="empty-fx" /> : <Tile icon={icon} tone="accent" className="empty-icon" />}
    <h3>{title}</h3><p>{description}</p>
    {action && <Button>{action}</Button>}
  </Card>
);

const Banner = ({ tone, icon = 'Sparkles', title, description, action, effect }) => (
  <div className="banner" data-tone={tone} data-effect={effect ? true : undefined}>
    {effect && <FxBackdrop {...effect} className="banner-fx" />}
    <Icon name={icon} />
    <div><b>{title}</b>{description && <p>{description}</p>}</div>
    {action && <Button size="sm" variant="outline">{action}</Button>}
  </div>
);

const renderers = {
  heading: Heading, hero: Hero, chips: Chips, tabs: Tabs, stats: Stats, chart: ChartBlock, table: TableBlock, products: Products,
  facets: Facets, 'product-detail': ProductDetail, cart: Cart, summary: Summary, steps: Steps, fields: Fields,
  'progress-list': ProgressList, activity: Activity, kv: Kv, empty: Empty, banner: Banner,
  ...marketRenderers,
  ...financeRenderers,
  ...travelRenderers,
  ...consumerRenderers,
  ...workRenderers,
  ...projectRenderers,
  ...fxRenderers,
  ...siteRenderers,
  ...pressRenderers,
  ...careRenderers,
  ...listingRenderers,
  ...musicRenderers,
  ...mediaRenderers,
  ...lingoRenderers,
};

// Every block sits in a layout-neutral wrapper that records where its data lives (data-block="blocks.2").
// export-kit.mjs uses it to mark data slots, so a kit can be filled with real data later.
export function Blocks({ blocks, path = 'blocks' }) {
  return blocks.map((item, index) => {
    const here = `${path}.${index}`;
    if (item.block === 'row') {
      return (
        <div key={index} data-block={here} style={{ display: 'contents' }}>
          <div className="block-row" style={{ '--tracks': item.widths.split(':').map(n => `minmax(0, ${n}fr)`).join(' ') }}>
            <Blocks blocks={item.children} path={`${here}.children`} />
          </div>
        </div>
      );
    }
    const Component = renderers[item.block];
    return <div key={index} data-block={here} style={{ display: 'contents' }}><Component {...item} /></div>;
  });
}

export function PageTemplate({ data }) {
  return <div className="page-blocks"><Blocks blocks={data.blocks} /></div>;
}
