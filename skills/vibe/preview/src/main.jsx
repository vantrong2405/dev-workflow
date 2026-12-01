import { Fragment, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArrowUpRight, ChevronDown, TrendingDown, TrendingUp, ChevronRight, ChevronsUpDown, Search, X, icons } from 'lucide-react';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/lexend/400.css';
import '@fontsource/lexend/600.css';
import '@fontsource/lexend/700.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/600.css';
import '@fontsource/roboto/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/open-sans/400.css';
import '@fontsource/open-sans/600.css';
import '@fontsource/open-sans/700.css';
import '@fontsource/merriweather/400.css';
import '@fontsource/merriweather/600.css';
import '@fontsource/merriweather/700.css';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub,
  SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarTrigger,
} from '@/components/ui/sidebar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { PageTemplate } from './blocks.jsx';
import './pic.css';
import { Logo } from './logo.jsx';
import './market.css';
import './finance.css';
import './travel.css';
import './consumer.css';
import './work.css';
import './project.css';
import './fx.css';
import './site.css';
import './press.css';
import './care.css';
import './listing.css';
import './music.css';
import './media.css';
import './lingo.css';
import './styles.css';

function Actions({ actions }) {
  return actions && (
    <div className="flex flex-wrap gap-2">
      {actions.secondary && <Button variant="outline">{actions.secondary}</Button>}
      {actions.primary && <Button>{actions.primary}</Button>}
    </div>
  );
}

function Heading({ data, actions = false, section = false }) {
  const Title = section ? 'h2' : 'h1';
  return (
    <header className="screen-heading">
      <div>
        <Title>{data.title}</Title>
        {data.description && <p>{data.description}</p>}
      </div>
      {actions && <Actions actions={data.actions} />}
    </header>
  );
}

function Status({ value, tone = 'neutral' }) {
  return <Badge variant="secondary" className="status" data-tone={tone}>{value}</Badge>;
}

function Summary({ items }) {
  return items && (
    <Card className="summary-card gap-0 py-0 shadow-none">
      <dl className="summary-strip">
        {items.map(({ label, value, tone = 'neutral' }, index) => (
          <div key={index} data-tone={tone}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </Card>
  );
}

function List({ data, variant, scene, section = false }) {
  return (
    <>
      <Heading data={data} section={section} />
      <Summary items={scene === 'empty' ? undefined : data.summary} />
      <Card className="record-list gap-0 py-0 shadow-none">
        {(data.search || data.filters?.length > 0 || data.actions) && (
          <div className="record-toolbar">
            <div className="record-filters">
              {data.search && (
                <div className="record-search">
                  <Search aria-hidden="true" />
                  <Input type="search" readOnly aria-label={data.search} placeholder={data.search} />
                </div>
              )}
              {data.filters?.map((filter, index) => (
                <Button key={index} variant="outline">{filter}<ChevronDown aria-hidden="true" /></Button>
              ))}
            </div>
            <Actions actions={data.actions} />
          </div>
        )}
        <Table className="record-table" data-density={variant}>
          <TableHeader>
            <TableRow>
              {data.columns.map((column, index) => <TableHead key={index} scope="col">{column}</TableHead>)}
              {data.rowAction && <TableHead scope="col" aria-label={data.rowAction} />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {scene === 'empty' || data.rows.length === 0 ? (
              <TableRow><TableCell colSpan={data.columns.length + Number(Boolean(data.rowAction))} className="empty-state">{data.emptyMessage}</TableCell></TableRow>
            ) : data.rows.map((row, index) => (
              <TableRow key={index}>
                {row.map((value, cellIndex) => {
                  const tone = data.statusTones && Object.hasOwn(data.statusTones, value) ? data.statusTones[value] : undefined;
                  return <TableCell key={cellIndex}>{cellIndex === data.statusColumn ? <Status value={value} tone={tone} /> : value}</TableCell>;
                })}
                {data.rowAction && <TableCell className="record-action"><Button variant="ghost" size="sm">{data.rowAction}<ArrowUpRight aria-hidden="true" /></Button></TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}

function Dashboard({ data }) {
  const { activity, queue } = data;
  const chartConfig = {
    incoming: { label: activity.incomingLabel, color: 'var(--accent)' },
    outgoing: { label: activity.outgoingLabel, color: 'var(--chart-secondary)' },
  };
  const queuedTotal = queue.groups.reduce((total, group) => total + group.count, 0);
  return (
    <div className="operations-dashboard">
      <Heading data={data} actions />
      <div className="dashboard-metrics">
        {data.metrics.map(({ label, value, context, trend, tone = 'neutral' }) => (
          <Card key={label} className="dashboard-metric gap-2 py-4 shadow-none" data-tone={tone}>
            <CardHeader className="gap-1 px-4">
              <CardDescription>{label}</CardDescription>
              <CardTitle>{value}</CardTitle>
              {trend && (
                <Badge variant="outline" className="metric-trend" data-tone={trend.startsWith('-') ? 'warning' : 'success'}>
                  {trend.startsWith('-') ? <TrendingDown aria-hidden="true" /> : <TrendingUp aria-hidden="true" />}{trend}
                </Badge>
              )}
            </CardHeader>
            <CardContent className="px-4 text-xs text-muted-foreground">{context}</CardContent>
          </Card>
        ))}
      </div>
      <div className="dashboard-analysis">
        <Card className="gap-3 py-4 shadow-none">
          <CardHeader className="px-4"><CardTitle>{activity.title}</CardTitle><CardDescription>{activity.description}</CardDescription></CardHeader>
          <CardContent className="px-4">
            <ChartContainer config={chartConfig} className="dashboard-chart">
              <AreaChart data={activity.data} accessibilityLayer margin={{ left: -20, right: 5 }}>
                <defs>
                  {['incoming', 'outgoing'].map(key => (
                    <linearGradient key={key} id={`fill-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.55} />
                      <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.05} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={6} />
                <YAxis tickLine={false} axisLine={false} allowDecimals={false} domain={[0, 'dataMax + 6']} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area dataKey="incoming" type="natural" fill="url(#fill-incoming)" stroke="var(--color-incoming)" strokeWidth={2} isAnimationActive={false} />
                <Area dataKey="outgoing" type="natural" fill="url(#fill-outgoing)" stroke="var(--color-outgoing)" strokeWidth={2} isAnimationActive={false} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="gap-4 py-4 shadow-none">
          <CardHeader className="px-4"><CardTitle>{queue.title}</CardTitle><CardDescription>{queue.description}</CardDescription></CardHeader>
          <CardContent className="dashboard-queue px-4">
            {queue.groups.map(({ label, count }) => (
              <div key={label}>
                <p><span>{label}</span><Badge variant="secondary">{count}</Badge></p>
                <Progress value={queuedTotal ? (count / queuedTotal) * 100 : 0} aria-label={label} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <List data={data.orders} variant="compact" scene="default" section />
    </div>
  );
}

const overlays = {
  side: { Root: Sheet, Content: SheetContent, Header: SheetHeader, Title: SheetTitle, Description: SheetDescription, Footer: SheetFooter, Close: SheetClose },
  center: { Root: Dialog, Content: DialogContent, Header: DialogHeader, Title: DialogTitle, Description: DialogDescription, Footer: DialogFooter, Close: DialogClose },
};

function Overlay({ data, label, placement, children }) {
  const { Root, Content, Header, Title, Description, Footer, Close } = overlays[placement];
  return (
    <Root defaultOpen>
      <Content className="preview-overlay" data-placement={placement} showCloseButton={!data.dismissLabel} onOpenAutoFocus={event => event.preventDefault()} {...(!data.description && { 'aria-describedby': undefined })}>
        <Header className="overlay-header">
          {label && <p className="scene-label">{label}</p>}
          <Title className="display-title">{data.title}</Title>
          {data.description && <Description>{data.description}</Description>}
        </Header>
        {data.dismissLabel && (
          <Close asChild>
            <Button variant="ghost" size="icon" className="overlay-dismiss" aria-label={data.dismissLabel}><X aria-hidden="true" /></Button>
          </Close>
        )}
        <div className="overlay-body">{children}</div>
        {data.actions && <Footer className="preview-actions"><Actions actions={data.actions} /></Footer>}
      </Content>
    </Root>
  );
}

function DetailFields({ data }) {
  return (
    <>
      {data.status && <Status value={data.status} tone={data.statusTone} />}
      <dl className="detail-fields">
        {data.fields.map(({ label, value }, index) => (
          <div key={index}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </>
  );
}

function Detail({ data, variant, label }) {
  if (variant === 'panel') {
    return <Overlay data={data} label={label} placement="side"><DetailFields data={data} /></Overlay>;
  }
  return <article className="max-w-3xl"><Heading data={data} actions /><Card className="page-card gap-0 shadow-none"><DetailFields data={data} /></Card></article>;
}

function FormFields({ data, invalid }) {
  return (
    <FieldGroup className="gap-4">
      {data.fields.map(({ label, kind, value, options, error }, index) => {
        const id = `field-${index}`;
        const message = invalid ? error : undefined;
        const props = { id, defaultValue: value, 'aria-invalid': Boolean(message), 'aria-describedby': message ? `${id}-error` : undefined };
        return (
          <Field key={id} data-invalid={Boolean(message)} className="gap-1.5">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {kind === 'textarea' && <Textarea {...props} rows={3} />}
            {kind === 'input' && <Input {...props} />}
            {kind === 'select' && <NativeSelect {...props} className="w-full">{options.map(option => <NativeSelectOption key={option}>{option}</NativeSelectOption>)}</NativeSelect>}
            {message && <FieldError id={`${id}-error`}>{message}</FieldError>}
          </Field>
        );
      })}
    </FieldGroup>
  );
}

function Form({ data, variant, scene, label }) {
  const fields = <FormFields data={data} invalid={scene === 'invalid'} />;
  if (variant === 'dialog') {
    return <Overlay data={data} label={label} placement="center">{fields}</Overlay>;
  }
  return (
    <article className="max-w-2xl">
      <Heading data={data} />
      <Card className="page-card shadow-none">
        {fields}
        {data.actions && <footer className="page-actions"><Actions actions={data.actions} /></footer>}
      </Card>
    </article>
  );
}

function Brand({ app, mark, logo }) {
  if (logo) return <div className="workspace-brand"><Logo app={app} logo={logo} size="sm" word={false} /><span className="workspace-brand-name">{logo.word ?? app}</span></div>;
  return <div className="workspace-brand"><Badge className="brand-mark" aria-hidden="true">{mark ?? [...app][0]}</Badge><span className="workspace-brand-name">{app}</span></div>;
}

function NavIcon({ name }) {
  const Icon = icons[name ?? 'LayoutDashboard'];
  return <Icon aria-hidden="true" />;
}

const isActive = (item, current) => (current ? item.label === current : item.current);

function NavItem({ item, current, collapsible }) {
  const active = isActive(item, current);
  const inner = <><NavIcon name={item.icon} /><span>{item.label}</span>{item.children && collapsible && <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />}</>;
  // A screen id in `href` makes the item a real link in the exported pages (clickable prototype).
  const target = item.href && !item.children ? (/[./#]/.test(item.href) ? item.href : `${item.href}.html`) : undefined;
  const button = target ? (
    <SidebarMenuButton asChild isActive={active} tooltip={item.label}><a href={target} aria-current={active ? 'page' : undefined}>{inner}</a></SidebarMenuButton>
  ) : (
    <SidebarMenuButton isActive={active} tooltip={item.label} aria-current={active ? 'page' : undefined}>{inner}</SidebarMenuButton>
  );
  const badge = item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>;
  const sub = item.children && (
    <SidebarMenuSub>
      {item.children.map(child => (
        <SidebarMenuSubItem key={child.label}>
          <SidebarMenuSubButton isActive={child.current}><span>{child.label}</span></SidebarMenuSubButton>
        </SidebarMenuSubItem>
      ))}
    </SidebarMenuSub>
  );
  if (item.children && collapsible) {
    return (
      <Collapsible asChild defaultOpen className="group/collapsible">
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>{button}</CollapsibleTrigger>
          <CollapsibleContent>{sub}</CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }
  return <SidebarMenuItem>{button}{badge}{sub}</SidebarMenuItem>;
}

function Navigation({ items, current, shell }) {
  const groups = [...Map.groupBy(items, item => item.group ?? '')];
  const collapsible = ['collapsible', 'floating'].includes(shell);
  const nested = !['grouped', 'icon-hover'].includes(shell);
  return groups.map(([name, group]) => (
    <SidebarGroup key={name}>
      {name && <SidebarGroupLabel>{name}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {group.map(item => <NavItem key={item.label} item={nested ? item : { ...item, children: undefined }} current={current} collapsible={collapsible} />)}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ));
}

function UserMenu({ user }) {
  if (!user) return null;
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" tooltip={user.name}>
          <Avatar className="size-8 rounded-lg"><AvatarFallback className="rounded-lg">{[...user.name].slice(0, 2).join('')}</AvatarFallback></Avatar>
          <span className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{user.name}</span>
            {user.email && <span className="truncate text-xs">{user.email}</span>}
          </span>
          <ChevronsUpDown className="ml-auto" />
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function Crumbs({ label }) {
  const parts = label.split(' / ');
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {parts.map((part, index) => (
          <Fragment key={part}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {index === parts.length - 1 ? <BreadcrumbPage>{part}</BreadcrumbPage> : <BreadcrumbLink>{part}</BreadcrumbLink>}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function HeaderActions({ workspace }) {
  return (
    <div className="header-actions">
      {workspace.actions?.map(({ icon, label, badge, text, alert }) => (
        <span key={label} className={`icon-btn ${text ? 'pill' : ''}`} data-alert={Boolean(alert)} role="img" aria-label={label}>
          <NavIcon name={icon} />{text && <em>{text}</em>}{badge && <b>{badge}</b>}
        </span>
      ))}
      <span className="icon-btn" role="img" aria-label="Đổi giao diện sáng tối" data-kit="toggle-mode"><NavIcon name="Sun" /></span>
      {workspace.user && (
        <div className="user">
          <Avatar className="size-8"><AvatarFallback>{[...workspace.user.name].slice(0, 2).join('')}</AvatarFallback></Avatar>
          <div className="hidden sm:block"><b>{workspace.user.name}</b>{workspace.user.email && <small>{workspace.user.email}</small>}</div>
        </div>
      )}
    </div>
  );
}

function FinHeader({ workspace }) {
  const { header, user } = workspace;
  return (
    <div className="fin-header">
      <div className="fin-search"><Search aria-hidden="true" /><span>{header.search}</span><kbd>/</kbd></div>
      <span className="fin-period"><NavIcon name="CalendarDays" />{header.period}<ChevronDown aria-hidden="true" /></span>
      <span className="fin-quick"><NavIcon name={header.quick.icon} />{header.quick.label}</span>
      <span className="icon-btn fin-bell" role="img" aria-label="Thông báo"><NavIcon name="Bell" />{header.bell && <b>{header.bell}</b>}</span>
      <span className="icon-btn" role="img" aria-label="Đổi giao diện sáng tối" data-kit="toggle-mode"><NavIcon name="Sun" /></span>
      {user && <Avatar className="size-8"><AvatarFallback>{[...user.name].slice(0, 2).join('')}</AvatarFallback></Avatar>}
    </div>
  );
}

function SiteHeader({ label, sticky, workspace }) {
  const dense = workspace?.style === 'dense';
  return (
    <header className="site-header" data-sticky={sticky}>
      <SidebarTrigger />
      {!dense && <><Separator orientation="vertical" className="h-4" /><Crumbs label={label} /></>}
      {dense && (workspace.header ? <FinHeader workspace={workspace} /> : <HeaderActions workspace={workspace} />)}
    </header>
  );
}

const sidebarProps = {
  'icon-hover': { collapsible: 'icon' },
  grouped: { collapsible: 'offcanvas' },
  collapsible: { collapsible: 'offcanvas' },
  submenus: { collapsible: 'offcanvas' },
  floating: { variant: 'floating', collapsible: 'offcanvas' },
  inset: { variant: 'inset', collapsible: 'offcanvas' },
  right: { side: 'right', collapsible: 'offcanvas' },
  'sticky-header': { collapsible: 'offcanvas' },
  dual: { collapsible: 'offcanvas' },
};

function DetailAside() {
  return (
    <aside className="detail-aside" aria-label="Chi tiết">
      <Skeleton className="h-4 w-1/2" />
      {[0, 1, 2, 3].map(index => <div key={index} className="aside-row"><Skeleton className="size-8 rounded-full" /><div><Skeleton className="h-3 w-24" /><Skeleton className="mt-1.5 h-3 w-16" /></div></div>)}
    </aside>
  );
}

function TopNav({ app, label, workspace, currentNavigation, children }) {
  return (
    <div className="workspace shell-top-nav">
      <header className="top-nav">
        <Brand app={app} mark={workspace.mark} logo={workspace.logo} />
        {workspace.search && <div className="nav-search"><Search aria-hidden="true" /><Input type="search" readOnly aria-label={workspace.search} placeholder={workspace.search} /></div>}
        <nav aria-label="Main">
          {workspace.navigation.map(item => {
            const active = isActive(item, currentNavigation);
            const label = <><NavIcon name={item.icon} />{item.label}</>;
            const href = item.href && (/[./#]/.test(item.href) ? item.href : `${item.href}.html`);
            return <Button key={item.label} asChild={Boolean(href)} variant="ghost" size="sm" data-active={active} aria-current={active ? 'page' : undefined}>
              {href ? <a href={href}>{label}</a> : label}
            </Button>;
          })}
        </nav>
        {workspace.actions && <div className="nav-actions">{workspace.actions.map(({ icon, label, badge }) => <span key={label} className="icon-btn" role="img" aria-label={label}><NavIcon name={icon} />{badge && <b>{badge}</b>}</span>)}</div>}
        {workspace.user && <Avatar className="size-8"><AvatarFallback>{[...workspace.user.name].slice(0, 2).join('')}</AvatarFallback></Avatar>}
      </header>
      <main className="workspace-main"><Crumbs label={label} />{children}</main>
    </div>
  );
}

function MarketShell({ app, workspace, currentNavigation, children }) {
  const market = workspace.market;
  const actions = market.actions ?? [
    { icon: 'Heart', label: 'Yêu thích' },
    { icon: 'User', label: 'Tài khoản', href: market.account ?? 'shop-account' },
    ...(market.cart ? [{ icon: 'ShoppingCart', label: 'Giỏ hàng', href: market.cart, badge: market.cartBadge }] : []),
  ];
  const menu = market.menu.map(item => (typeof item === 'string' ? { label: item, href: market.menuHref ?? 'shop-category' } : { href: market.menuHref ?? 'shop-category', ...item }));
  const links = menu.map(item => (
    <a key={item.label} href={`${item.href}.html`} aria-current={isActive(item, currentNavigation) ? 'page' : undefined}>{item.label}</a>
  ));
  return (
    <div className="workspace shell-market">
      {market.promo && <div className="mk-promo">{market.promo}</div>}
      <header className="mk-header">
        <div className="mk-wrap mk-main" data-cat={market.category ? 'yes' : 'no'} data-search={workspace.search ? 'yes' : 'no'}>
          <a className="mk-logo" href={`${market.home}.html`}><Logo app={app} logo={workspace.logo ?? { mark: 'cloud' }} /></a>
          {market.category && <span className="mk-catbtn"><NavIcon name={market.category.icon ?? 'LayoutGrid'} />{market.category.label}</span>}
          {workspace.search ? <div className="mk-search-box"><Search aria-hidden="true" /><span>{workspace.search}</span><button type="button">Tìm</button></div> : <nav className="mk-menu-inline" aria-label="Điều hướng">{links}</nav>}
          <nav className="mk-actions" aria-label="Tài khoản">
            {actions.map(({ icon, label, href, badge }) => (href
              ? <a key={label} className="mk-action" href={`${href}.html`} aria-label={label}><NavIcon name={icon} />{badge && <b>{badge}</b>}</a>
              : <span key={label} className="mk-action" role="img" aria-label={label}><NavIcon name={icon} />{badge && <b>{badge}</b>}</span>))}
          </nav>
        </div>
        {workspace.search && <nav className="mk-menu" aria-label="Điều hướng"><div className="mk-wrap">{links}</div></nav>}
      </header>
      <main className="mk-page"><div className="mk-wrap">{children}</div></main>
      {market.footer && (
        <footer className="mk-footer"><div className="mk-wrap">
          <div className="mk-footer-brand"><Logo app={app} logo={workspace.logo ?? { mark: 'cloud' }} />{market.blurb && <p>{market.blurb}</p>}</div>
          {market.footer.map(column => <div key={column.title}><h4>{column.title}</h4>{column.links.map(item => <span key={item}>{item}</span>)}</div>)}
        </div></footer>
      )}
    </div>
  );
}

function Workspace({ app, label, workspace, currentNavigation, children, duplicateTitle }) {
  if (!workspace) {
    return (
      <div className="workspace">
        <header className="workspace-bar"><Brand app={app} /><span className="scene-label">{label}</span></header>
        <main className="workspace-main">{children}</main>
      </div>
    );
  }
  const shell = workspace.shell ?? 'icon-hover';
  if (workspace.style === 'market') return <MarketShell {...{ app, workspace, currentNavigation, children }} />;
  if (shell === 'top-nav') return <TopNav {...{ app, label, workspace, currentNavigation, children }} />;
  const [open, setOpen] = useState(workspace.sidebar ? workspace.sidebar === 'expanded' : shell !== 'icon-hover');
  const hover = shell === 'icon-hover';
  const sidebar = (
    <Sidebar
      {...sidebarProps[shell]}
      {...(hover && { onMouseEnter: () => setOpen(true), onMouseLeave: () => setOpen(false) })}
      {...(shell === 'sticky-header' && { className: 'top-(--header-height) h-[calc(100svh-var(--header-height))]!' })}
    >
      <SidebarHeader className="sidebar-heading"><Brand app={app} mark={workspace.mark} logo={workspace.logo} /></SidebarHeader>
      <SidebarContent><Navigation items={workspace.navigation} current={currentNavigation} shell={shell} /></SidebarContent>
      <SidebarFooter><UserMenu user={workspace.user} /></SidebarFooter>
    </Sidebar>
  );
  const content = (
    <>
      <SiteHeader label={label} workspace={workspace} />
      <div className="workspace-main">{workspace.style === 'dense' && <h1 className="crumb-title" data-dup={duplicateTitle ? 'yes' : undefined}><Crumbs label={label} /></h1>}{children}</div>
    </>
  );
  return (
    <SidebarProvider className={`workspace shell-${shell}`} open={open} onOpenChange={setOpen} style={{ '--sidebar-width': '15rem', '--header-height': '3.5rem' }}>
      {shell === 'sticky-header' ? (
        <div className="flex w-full flex-col">
          <header className="site-header sticky-top"><Brand app={app} mark={workspace.mark} logo={workspace.logo} /><Separator orientation="vertical" className="h-4" /><Crumbs label={label} /></header>
          <div className="flex flex-1">{sidebar}<SidebarInset className="min-w-0 bg-canvas"><div className="workspace-main">{children}</div></SidebarInset></div>
        </div>
      ) : (
        <>
          {sidebar}
          <SidebarInset className="min-w-0 bg-canvas">
            {shell === 'dual'
              ? <div className="dual-body"><div className="min-w-0 flex-1">{content}</div><DetailAside /></div>
              : content}
          </SidebarInset>
        </>
      )}
    </SidebarProvider>
  );
}

// Lets the exporter embed every icon a screen's data can name, so a refilled page can swap icons.
window.vibeIcon = name => { const Component = icons[name]; return Component ? renderToStaticMarkup(<Component />) : ''; };

const templates = { list: List, detail: Detail, form: Form, dashboard: Dashboard, page: ({ data }) => <PageTemplate data={data} /> };
const { screen, locale, palette, workspace, background, font, radius, mode } = window.vibePreview;
const Template = templates[screen.template];
const isOverlay = ['panel', 'dialog'].includes(screen.variant);
document.documentElement.lang = locale;
document.documentElement.classList.toggle('dark', mode === 'dark');
document.documentElement.dataset.style = workspace?.style ?? 'default';
document.documentElement.dataset.look = workspace?.look ?? 'classic';
for (const [role, color] of Object.entries(palette)) {
  document.documentElement.style.setProperty(`--${role}`, color);
}
document.documentElement.style.setProperty('--font-family', `"${font}"`);
document.documentElement.style.setProperty('--radius', radius);

createRoot(document.getElementById('root')).render(
  <div data-vibe-ready={screen.id}>
    <Workspace app={screen.data.app} label={background?.label ?? screen.label} workspace={workspace} currentNavigation={screen.currentNavigation} duplicateTitle={screen.template === 'page' && screen.data.blocks?.[0]?.block === 'heading' && screen.data.blocks[0].title.trim() === (background?.label ?? screen.label).split(' / ').pop().trim()}>
      {background && <List {...background} />}
      {!isOverlay && <Template {...screen} />}
    </Workspace>
    {isOverlay && <Template {...screen} />}
  </div>,
);
