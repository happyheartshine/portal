'use client';

import { useQuery } from '@tanstack/react-query';
import { employeeApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AppHomePage() {
  const { user } = useAuth();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['dashboard', currentMonth],
    queryFn: () => employeeApi.getDashboard(currentMonth).then((res) => res.data),
  });

  const { data: trends } = useQuery({
    queryKey: ['orderTrends', 30],
    queryFn: () => employeeApi.getOrderTrends(30).then((res) => res.data),
  });

  const { data: warnings } = useQuery({
    queryKey: ['warnings'],
    queryFn: () => employeeApi.getWarnings().then((res) => res.data),
  });

  const unreadWarnings = warnings?.filter((w: any) => !w.isRead) || [];

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Month Salary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {formatCurrency(Number(dashboard?.salary || 0))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total Deductions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">
                {formatCurrency(Number(dashboard?.totalDeductions || 0))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Approved Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {dashboard?.approvedOrders || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ongoing Refunds</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {dashboard?.ongoingRefunds || 0}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {unreadWarnings.length > 0 && (
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              Active Warnings ({unreadWarnings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {unreadWarnings.slice(0, 3).map((warning: any) => (
                <div key={warning.id} className="p-3 bg-white rounded border">
                  <p className="font-medium">{warning.reason}</p>
                  <p className="text-sm text-gray-600">{warning.sourceTag}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Order Trends (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          {trends ? (
            <div className="space-y-2">
              {trends.slice(-7).map((trend: any) => (
                <div key={trend.date} className="flex justify-between items-center">
                  <span className="text-sm">{trend.date}</span>
                  <div className="flex gap-4">
                    <span className="text-sm">Submitted: {trend.submitted}</span>
                    <span className="text-sm text-green-600">
                      Approved: {trend.approved}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Skeleton className="h-32 w-full" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}



