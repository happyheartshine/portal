'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { managerApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';
import { CheckCircle } from 'lucide-react';

export default function ManagerRefundsPage() {
  const queryClient = useQueryClient();

  const { data: refunds, isLoading } = useQuery({
    queryKey: ['managerPendingRefunds'],
    queryFn: () => managerApi.getPendingRefunds().then((res) => res.data),
  });

  const processMutation = useMutation({
    mutationFn: (id: string) => managerApi.processRefund(id),
    onSuccess: () => {
      toast.success('Refund processed successfully');
      queryClient.invalidateQueries({ queryKey: ['managerPendingRefunds'] });
      queryClient.invalidateQueries({ queryKey: ['managerDashboardStats'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to process refund');
    },
  });

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Pending Refund Requests</h1>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : refunds && refunds.length > 0 ? (
        <div className="space-y-4">
          {refunds.map((refund: any) => (
            <Card key={refund.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <h3 className="font-semibold text-lg">
                        {refund.requestedBy.name}
                      </h3>
                      <span className="text-sm text-gray-600">
                        {refund.requestedBy.email}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Customer</p>
                        <p className="font-medium">{refund.customerName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Amount</p>
                        <p className="font-medium text-red-600">
                          {formatCurrency(Number(refund.amount))}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Server</p>
                        <p className="font-medium">{refund.server}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Category</p>
                        <p className="font-medium">{refund.category}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Zelle Sender</p>
                        <p className="font-medium">{refund.zelleSenderName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Requested</p>
                        <p className="font-medium text-sm">
                          {formatDate(refund.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-sm text-gray-600 mb-1">Reason</p>
                      <p className="text-sm bg-gray-50 p-2 rounded">
                        {refund.reason}
                      </p>
                    </div>
                    {refund.screenshotUrl && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 mb-2">Screenshot</p>
                        <a
                          href={refund.screenshotUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm"
                        >
                          View Screenshot
                        </a>
                      </div>
                    )}
                  </div>
                  <div className="ml-4">
                    <Button
                      onClick={() => processMutation.mutate(refund.id)}
                      disabled={processMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Done
                    </Button>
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
              No pending refund requests found
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

