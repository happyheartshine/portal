'use client';

import { RouteGuard } from '@/components/route-guard';
import { MobileTabs } from '@/components/mobile-tabs';
import { AppHeader } from '@/components/app-header';
import { DesktopSidebar } from '@/components/desktop-sidebar';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={['EMPLOYEE', 'MANAGER']}>
      <div className="min-h-screen bg-gray-50">
        <DesktopSidebar />
        <div className="md:ml-64">
          <AppHeader />
          <main className="pb-16 md:pb-0">
            {children}
          </main>
        </div>
        <MobileTabs />
      </div>
    </RouteGuard>
  );
}

