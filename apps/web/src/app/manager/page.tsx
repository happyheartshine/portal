'use client';

import { useQuery } from '@tanstack/react-query';
import { managerApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ManagerDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['managerDashboardStats'],
    queryFn: () => managerApi.getDashboardStats().then((res) => res.data),
  });

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Manager Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pending Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <>
                <p className="text-3xl font-bold">
                  {stats?.pendingOrdersCount || 0}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Orders awaiting approval
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Refund Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <>
                <p className="text-3xl font-bold">
                  {stats?.pendingRefundsCount || 0}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Pending refund requests
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Link href="/manager/orders">
            <Button className="w-full" variant="outline">
              Review Pending Orders
            </Button>
          </Link>
          <Link href="/manager/refunds">
            <Button className="w-full" variant="outline">
              Process Refund Requests
            </Button>
          </Link>
          <Link href="/manager/discipline">
            <Button className="w-full" variant="outline">
              Issue Warning
            </Button>
          </Link>
          <Link href="/manager/attendance">
            <Button className="w-full" variant="outline">
              Team Attendance
            </Button>
          </Link>
          <Link href="/manager/coupon-audit">
            <Button className="w-full" variant="outline">
              Coupon Audit
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}


