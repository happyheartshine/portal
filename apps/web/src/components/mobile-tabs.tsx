'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Home, Package, Receipt, Ticket, Calendar, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

const employeeTabs = [
  { href: '/app', label: 'Home', icon: Home },
  { href: '/app/orders', label: 'Orders', icon: Package },
  { href: '/app/refunds', label: 'Refunds', icon: Receipt },
  { href: '/app/coupons', label: 'Coupons', icon: Ticket },
  { href: '/app/attendance', label: 'Attendance', icon: Calendar },
  { href: '/app/warnings', label: 'Warnings', icon: AlertTriangle },
];

const managerTabs = [
  { href: '/manager', label: 'Home', icon: Home },
  { href: '/manager/orders', label: 'Orders', icon: Package },
  { href: '/manager/refunds', label: 'Refunds', icon: Receipt },
  { href: '/manager/discipline', label: 'Discipline', icon: AlertTriangle },
  { href: '/manager/attendance', label: 'Attendance', icon: Calendar },
  { href: '/manager/coupon-audit', label: 'Audit', icon: Ticket },
];

export function MobileTabs() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isManager = user?.role === 'MANAGER';
  const tabs = isManager ? managerTabs : employeeTabs;

  // Check if current path matches any tab
  const isActive = (href: string) => {
    if (href === '/app' || href === '/manager') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden">
      <div className="flex justify-around items-center h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full',
                active ? 'text-blue-600' : 'text-gray-600'
              )}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
