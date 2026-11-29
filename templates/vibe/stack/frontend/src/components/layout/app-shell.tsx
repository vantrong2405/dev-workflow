'use client';

import { PanelLeft } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { Button } from '@/components/ui/button';
import { navItems } from '@/config/nav';
import { cn } from '@/lib/utils';

/**
 * Sidebar shell. Desktop: collapses to icons. Mobile: the sidebar is a drawer opened by the header button.
 * To switch layout (top nav, inset, right sidebar...) replace this one file; pages are untouched.
 */
export function AppShell({ appName = 'Kho Mộc', children }: { appName?: string; children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-dvh">
      {drawerOpen && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setDrawerOpen(false)} aria-hidden="true" />}
      <aside
        aria-label="Menu chính"
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-border bg-sidebar text-sidebar-foreground transition-transform md:static md:translate-x-0 md:transition-[width]',
          drawerOpen ? 'translate-x-0' : '-translate-x-full',
          collapsed && 'md:w-14',
        )}
      >
        <div className="flex h-14 items-center gap-2 px-3 font-semibold">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            {[...appName][0]}
          </span>
          <span className={cn(collapsed && 'md:hidden')}>{appName}</span>
        </div>
        <nav className="flex flex-col gap-1 px-2">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                title={label}
                aria-current={active ? 'page' : undefined}
                onClick={() => setDrawerOpen(false)}
                className={cn('flex h-10 items-center gap-3 rounded-md px-2 text-sm hover:bg-sidebar-accent', active && 'bg-sidebar-accent font-medium')}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className={cn(collapsed && 'md:hidden')}>{label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border bg-card px-4">
          <Button variant="ghost" size="icon" aria-label="Mở hoặc thu gọn menu" onClick={() => (window.matchMedia('(min-width: 768px)').matches ? setCollapsed(value => !value) : setDrawerOpen(true))}>
            <PanelLeft className="size-5" aria-hidden="true" />
          </Button>
          <Breadcrumb />
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
