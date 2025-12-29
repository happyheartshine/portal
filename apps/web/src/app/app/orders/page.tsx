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
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const orderSchema = z.object({
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  submittedCount: z.number().min(0, 'Count must be 0 or greater'),
});

type OrderForm = z.infer<typeof orderSchema>;

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', currentMonth],
    queryFn: () => employeeApi.getOrders(currentMonth).then((res) => res.data),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      dateKey: selectedDate,
      submittedCount: 0,
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: (data: OrderForm) => employeeApi.createOrder(data),
    onSuccess: () => {
      toast.success('Order submitted successfully');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      reset();
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Failed to submit order'
      );
    },
  });

  const onSubmit = (data: OrderForm) => {
    createOrderMutation.mutate(data);
  };

  const selectedOrder = orders?.find((o: any) => o.dateKey === selectedDate);
  const canEdit = !selectedOrder || selectedOrder.status === 'PENDING' || selectedOrder.status === 'REJECTED';

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Daily Orders</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Submit Order</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Date</label>
              <Input
                type="date"
                {...register('dateKey')}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  register('dateKey').onChange(e);
                }}
                max={new Date().toISOString().slice(0, 10)}
              />
              {errors.dateKey && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.dateKey.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Submitted Count
              </label>
              <Input
                type="number"
                {...register('submittedCount', { valueAsNumber: true })}
                disabled={!canEdit}
              />
              {errors.submittedCount && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.submittedCount.message}
                </p>
              )}
              {selectedOrder && selectedOrder.status === 'APPROVED' && (
                <p className="text-sm text-red-500 mt-1">
                  Cannot modify approved order
                </p>
              )}
            </div>
            <Button type="submit" disabled={!canEdit || createOrderMutation.isPending}>
              {createOrderMutation.isPending ? 'Submitting...' : 'Submit Order'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Order History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="space-y-2">
              {orders && orders.length > 0 ? (
                orders.map((order: any) => (
                  <div
                    key={order.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded"
                  >
                    <div>
                      <span className="font-medium">{formatDate(order.dateKey)}</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${
                        order.status === 'APPROVED'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <div>Submitted: {order.submittedCount}</div>
                      {order.approvedCount !== null && (
                        <div className="text-sm text-green-600">
                          Approved: {order.approvedCount}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">
                  No orders submitted this month
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



