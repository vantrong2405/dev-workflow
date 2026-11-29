import { Package, type LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

// One entry per page in the sidebar. Add a page = add a line here + a route in app/.
export const navItems: NavItem[] = [{ label: 'Đơn hàng', href: '/orders', icon: Package }];
