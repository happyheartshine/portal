'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { employeeApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';

const refundSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  zelleSenderName: z.string().min(1, 'Zelle sender name is required'),
  server: z.string().min(1, 'Server is required'),
  category: z.string().min(1, 'Category is required'),
  reason: z.string().min(1, 'Reason is required'),
  amount: z.number().min(0, 'Amount must be positive'),
  screenshot: z.instanceof(File).optional(),
});

type RefundForm = z.infer<typeof refundSchema>;

export default function RefundsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'pending' | 'done' | 'archived'>('pending');

  const { data: refunds, isLoading } = useQuery({
    queryKey: ['refunds', activeTab],
    queryFn: () => employeeApi.getRefunds(activeTab).then((res) => res.data),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<RefundForm>({
    resolver: zodResolver(refundSchema),
  });

  const screenshotFile = watch('screenshot');

  const createRefundMutation = useMutation({
    mutationFn: async (data: RefundForm) => {
      const formData = new FormData();
      formData.append('customerName', data.customerName);
      formData.append('zelleSenderName', data.zelleSenderName);
      formData.append('server', data.server);
      formData.append('category', data.category);
      formData.append('reason', data.reason);
      formData.append('amount', data.amount.toString());
      if (data.screenshot) {
        formData.append('screenshot', data.screenshot);
      }
      return employeeApi.createRefund(formData);
    },
    onSuccess: () => {
      toast.success('Refund request created successfully');
      queryClient.invalidateQueries({ queryKey: ['refunds'] });
      reset();
    },
    onError: () => {
      toast.error('Failed to create refund request');
    },
  });

  const confirmInformedMutation = useMutation({
    mutationFn: (id: string) => employeeApi.confirmRefundInformed(id),
    onSuccess: () => {
      toast.success('Refund request archived');
      queryClient.invalidateQueries({ queryKey: ['refunds'] });
    },
    onError: () => {
      toast.error('Failed to confirm informed');
    },
  });

  const onSubmit = (data: RefundForm) => {
    createRefundMutation.mutate(data);
  };

  const doneRefunds = refunds?.filter((r: any) => r.status === 'DONE') || [];

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Refund Requests</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Create Refund Request</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Customer Name
              </label>
              <Input {...register('customerName')} />
              {errors.customerName && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.customerName.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Zelle Sender Name
              </label>
              <Input {...register('zelleSenderName')} />
              {errors.zelleSenderName && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.zelleSenderName.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Server</label>
              <Input {...register('server')} />
              {errors.server && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.server.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <Input {...register('category')} />
              {errors.category && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.category.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Reason</label>
              <Input {...register('reason')} />
              {errors.reason && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.reason.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Amount</label>
              <Input
                type="number"
                step="0.01"
                {...register('amount', { valueAsNumber: true })}
              />
              {errors.amount && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.amount.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Screenshot
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  {...register('screenshot')}
                  className="hidden"
                  id="screenshot"
                />
                <label
                  htmlFor="screenshot"
                  className="flex items-center gap-2 px-4 py-2 border rounded cursor-pointer hover:bg-gray-50"
                >
                  <Upload className="w-4 h-4" />
                  {screenshotFile ? screenshotFile.name : 'Upload Screenshot'}
                </label>
              </div>
            </div>
            <Button type="submit" disabled={createRefundMutation.isPending}>
              {createRefundMutation.isPending
                ? 'Submitting...'
                : 'Submit Refund Request'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Refund Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Button
              variant={activeTab === 'pending' ? 'default' : 'outline'}
              onClick={() => setActiveTab('pending')}
            >
              Pending
            </Button>
            <Button
              variant={activeTab === 'done' ? 'default' : 'outline'}
              onClick={() => setActiveTab('done')}
            >
              Done
            </Button>
            <Button
              variant={activeTab === 'archived' ? 'default' : 'outline'}
              onClick={() => setActiveTab('archived')}
            >
              Archived
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <div className="space-y-2">
              {refunds && refunds.length > 0 ? (
                refunds.map((refund: any) => (
                  <div
                    key={refund.id}
                    className="p-4 bg-gray-50 rounded border"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium">{refund.customerName}</p>
                        <p className="text-sm text-gray-600">
                          {formatCurrency(Number(refund.amount))}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          refund.status === 'DONE'
                            ? 'bg-green-100 text-green-800'
                            : refund.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {refund.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {refund.reason}
                    </p>
                    {refund.status === 'DONE' && (
                      <Button
                        size="sm"
                        onClick={() => confirmInformedMutation.mutate(refund.id)}
                        disabled={confirmInformedMutation.isPending}
                      >
                        Confirm Informed
                      </Button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">
                  No refund requests found
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



