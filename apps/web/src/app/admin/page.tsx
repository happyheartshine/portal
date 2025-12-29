'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';

export default function AdminDashboardPage() {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const { data: orderAnalytics } = useQuery({
    queryKey: ['adminOrderAnalytics', 30],
    queryFn: () => adminApi.getOrderAnalytics(30).then((res) => res.data),
  });

  const { data: refundAnalytics } = useQuery({
    queryKey: ['adminRefundAnalytics', currentMonth],
    queryFn: () =>
      adminApi.getRefundAnalytics(currentMonth, true).then((res) => res.data),
  });

  const { data: creditAnalytics } = useQuery({
    queryKey: ['adminCreditAnalytics', currentMonth],
    queryFn: () =>
      adminApi.getCreditAnalytics(currentMonth).then((res) => res.data),
  });

  const { data: pendingSalary } = useQuery({
    queryKey: ['adminPendingSalary', currentMonth],
    queryFn: () =>
      adminApi.getPendingSalary(currentMonth).then((res) => res.data),
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pending Salary</CardTitle>
          </CardHeader>
          <CardContent>
            {pendingSalary ? (
              <div>
                <div className="text-3xl font-bold">
                  {formatCurrency(Number(pendingSalary.totalPendingSalary || 0))}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {pendingSalary.userCount} active users
                </p>
              </div>
            ) : (
              <Skeleton className="h-12 w-full" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Refunds (This Month)</CardTitle>
          </CardHeader>
          <CardContent>
            {refundAnalytics ? (
              <div>
                <div className="text-3xl font-bold">
                  {formatCurrency(Number(refundAnalytics.totalRefundsAmount || 0))}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {refundAnalytics.count} requests
                </p>
              </div>
            ) : (
              <Skeleton className="h-12 w-full" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Credits Issued</CardTitle>
          </CardHeader>
          <CardContent>
            {creditAnalytics ? (
              <div>
                <div className="text-3xl font-bold">
                  {formatCurrency(Number(creditAnalytics.totalIssuedAmount || 0))}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {creditAnalytics.issuedCount} coupons
                </p>
              </div>
            ) : (
              <Skeleton className="h-12 w-full" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Credits Redeemed</CardTitle>
          </CardHeader>
          <CardContent>
            {creditAnalytics ? (
              <div>
                <div className="text-3xl font-bold">
                  {formatCurrency(Number(creditAnalytics.totalRedeemedAmount || 0))}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {creditAnalytics.redeemedCount} coupons
                </p>
              </div>
            ) : (
              <Skeleton className="h-12 w-full" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Trends (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {orderAnalytics ? (
              <div className="space-y-2">
                {orderAnalytics.totalOrdersSeries
                  ?.slice(-7)
                  .map((trend: any) => (
                    <div
                      key={trend.date}
                      className="flex justify-between items-center"
                    >
                      <span className="text-sm">{trend.date}</span>
                      <span className="text-sm font-medium">
                        {trend.total} orders
                      </span>
                    </div>
                  ))}
              </div>
            ) : (
              <Skeleton className="h-32 w-full" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Refunds by Employee</CardTitle>
          </CardHeader>
          <CardContent>
            {refundAnalytics?.byEmployee &&
            refundAnalytics.byEmployee.length > 0 ? (
              <div className="space-y-2">
                {refundAnalytics.byEmployee.map((emp: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center"
                  >
                    <span className="text-sm">{emp.employeeName}</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(Number(emp.totalAmount))} ({emp.count})
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">
                No refund data available
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}



