'use client';

import { usePathname } from 'next/navigation';
import { Fragment } from 'react';
import { navItems } from '@/config/nav';

/** Breadcrumb from the URL: each segment is labelled from config/nav.ts, else the raw segment. */
export function Breadcrumb() {
  const segments = usePathname().split('/').filter(Boolean);
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
      <ol className="flex items-center gap-2">
        {segments.map((segment, index) => {
          const href = `/${segments.slice(0, index + 1).join('/')}`;
          const label = navItems.find(item => item.href === href)?.label ?? segment;
          const last = index === segments.length - 1;
          return (
            <Fragment key={href}>
              {index > 0 && <li aria-hidden="true">/</li>}
              <li aria-current={last ? 'page' : undefined} className={last ? 'font-medium text-foreground' : undefined}>
                {label}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
