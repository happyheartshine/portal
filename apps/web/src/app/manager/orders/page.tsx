'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { managerApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { formatDate, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';

export default function ManagerOrdersPage() {
  const queryClient = useQueryClient();
  const [approvedCounts, setApprovedCounts] = useState<Record<string, number>>({});

  const { data: orders, isLoading } = useQuery({
    queryKey: ['managerPendingOrders'],
    queryFn: () => managerApi.getPendingOrders().then((res) => res.data),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, action, approvedCount }: { id: string; action: 'approve' | 'reject'; approvedCount?: number }) =>
      managerApi.approveOrder(id, { action, approvedCount }),
    onSuccess: () => {
      toast.success('Order processed successfully');
      queryClient.invalidateQueries({ queryKey: ['managerPendingOrders'] });
      queryClient.invalidateQueries({ queryKey: ['managerDashboardStats'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to process order');
    },
  });

  const handleApprove = (orderId: string, submittedCount: number) => {
    const approvedCount = approvedCounts[orderId] ?? submittedCount;
    approveMutation.mutate({ id: orderId, action: 'approve', approvedCount });
  };

  const handleReject = (orderId: string) => {
    approveMutation.mutate({ id: orderId, action: 'reject' });
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Pending Orders</h1>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : orders && orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Card key={order.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="font-semibold text-lg">
                        {order.user.name}
                      </h3>
                      <span className="text-sm text-gray-600">
                        {order.user.email}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div>
                        <p className="text-sm text-gray-600">Date</p>
                        <p className="font-medium">{formatDate(order.dateKey)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Submitted Count</p>
                        <p className="font-medium">{order.submittedCount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <p className="font-medium text-yellow-600">PENDING</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Submitted</p>
                        <p className="font-medium text-sm">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 ml-4">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max={order.submittedCount}
                        placeholder="Approved count"
                        value={approvedCounts[order.id] ?? order.submittedCount}
                        onChange={(e) =>
                          setApprovedCounts({
                            ...approvedCounts,
                            [order.id]: parseInt(e.target.value) || order.submittedCount,
                          })
                        }
                        className="w-24"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(order.id, order.submittedCount)}
                        disabled={approveMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(order.id)}
                        disabled={approveMutation.isPending}
                        className="border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-gray-500">
              No pending orders found
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

