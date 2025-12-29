'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Home, Package, Receipt, Ticket, Calendar, AlertTriangle, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const employeeLinks = [
  { href: '/app', label: 'Dashboard', icon: Home },
  { href: '/app/orders', label: 'Orders', icon: Package },
  { href: '/app/refunds', label: 'Refunds', icon: Receipt },
  { href: '/app/coupons', label: 'Coupons', icon: Ticket },
  { href: '/app/attendance', label: 'Attendance', icon: Calendar },
  { href: '/app/warnings', label: 'Warnings', icon: AlertTriangle },
];

const managerLinks = [
  { href: '/manager', label: 'Dashboard', icon: Home },
  { href: '/manager/orders', label: 'Orders', icon: Package },
  { href: '/manager/refunds', label: 'Refunds', icon: Receipt },
  { href: '/manager/discipline', label: 'Discipline', icon: AlertTriangle },
  { href: '/manager/attendance', label: 'Attendance', icon: Calendar },
  { href: '/manager/coupon-audit', label: 'Coupon Audit', icon: Ticket },
];

export function DesktopSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const isManager = user?.role === 'MANAGER';
  const links = isManager ? managerLinks : employeeLinks;

  const isActive = (href: string) => {
    if (href === '/app' || href === '/manager') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 fixed left-0 top-0 h-full z-40">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">
          {isManager ? 'Manager Portal' : 'Employee Portal'}
        </h1>
        <p className="text-sm text-gray-600 mt-1">{user?.name}</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                    active
                      ? 'bg-blue-50 text-blue-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <Button
          onClick={logout}
          variant="ghost"
          className="w-full justify-start text-gray-700 hover:bg-gray-50"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </aside>
  );
}

