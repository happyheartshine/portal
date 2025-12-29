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

const generateCouponSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  server: z.string().min(1, 'Server is required'),
  category: z.string().min(1, 'Category is required'),
  reason: z.string().min(1, 'Reason is required'),
  zelleName: z.string().min(1, 'Zelle name is required'),
  amount: z.number().min(0, 'Amount must be positive'),
});

const honorCouponSchema = z.object({
  code: z.string().min(1, 'Coupon code is required'),
});

type GenerateCouponForm = z.infer<typeof generateCouponSchema>;
type HonorCouponForm = z.infer<typeof honorCouponSchema>;

export default function CouponsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'generate' | 'honor' | 'history'>('generate');

  const { data: history } = useQuery({
    queryKey: ['couponHistory'],
    queryFn: () => employeeApi.getCouponHistory().then((res) => res.data),
    enabled: activeTab === 'history',
  });

  const {
    register: registerGenerate,
    handleSubmit: handleSubmitGenerate,
    formState: { errors: errorsGenerate },
    reset: resetGenerate,
  } = useForm<GenerateCouponForm>({
    resolver: zodResolver(generateCouponSchema),
  });

  const {
    register: registerHonor,
    handleSubmit: handleSubmitHonor,
    formState: { errors: errorsHonor },
    reset: resetHonor,
  } = useForm<HonorCouponForm>({
    resolver: zodResolver(honorCouponSchema),
  });

  const generateMutation = useMutation({
    mutationFn: (data: GenerateCouponForm) =>
      employeeApi.generateCoupon(data),
    onSuccess: (response) => {
      toast.success(`Coupon generated: ${response.data.code}`);
      queryClient.invalidateQueries({ queryKey: ['couponHistory'] });
      resetGenerate();
    },
    onError: () => {
      toast.error('Failed to generate coupon');
    },
  });

  const honorMutation = useMutation({
    mutationFn: (data: HonorCouponForm) => employeeApi.honorCoupon(data.code),
    onSuccess: () => {
      toast.success('Coupon honored successfully');
      queryClient.invalidateQueries({ queryKey: ['couponHistory'] });
      resetHonor();
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Failed to honor coupon'
      );
    },
  });

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Coupons</h1>

      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === 'generate' ? 'default' : 'outline'}
          onClick={() => setActiveTab('generate')}
        >
          Generate
        </Button>
        <Button
          variant={activeTab === 'honor' ? 'default' : 'outline'}
          onClick={() => setActiveTab('honor')}
        >
          Honor
        </Button>
        <Button
          variant={activeTab === 'history' ? 'default' : 'outline'}
          onClick={() => setActiveTab('history')}
        >
          History
        </Button>
      </div>

      {activeTab === 'generate' && (
        <Card>
          <CardHeader>
            <CardTitle>Generate Coupon</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmitGenerate((data) =>
                generateMutation.mutate(data)
              )}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-2">
                  Customer Name
                </label>
                <Input {...registerGenerate('customerName')} />
                {errorsGenerate.customerName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errorsGenerate.customerName.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Server</label>
                <Input {...registerGenerate('server')} />
                {errorsGenerate.server && (
                  <p className="text-sm text-red-500 mt-1">
                    {errorsGenerate.server.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Category
                </label>
                <Input {...registerGenerate('category')} />
                {errorsGenerate.category && (
                  <p className="text-sm text-red-500 mt-1">
                    {errorsGenerate.category.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Reason</label>
                <Input {...registerGenerate('reason')} />
                {errorsGenerate.reason && (
                  <p className="text-sm text-red-500 mt-1">
                    {errorsGenerate.reason.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Zelle Name
                </label>
                <Input {...registerGenerate('zelleName')} />
                {errorsGenerate.zelleName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errorsGenerate.zelleName.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  {...registerGenerate('amount', { valueAsNumber: true })}
                />
                {errorsGenerate.amount && (
                  <p className="text-sm text-red-500 mt-1">
                    {errorsGenerate.amount.message}
                  </p>
                )}
              </div>
              <Button type="submit" disabled={generateMutation.isPending}>
                {generateMutation.isPending ? 'Generating...' : 'Generate Coupon'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'honor' && (
        <Card>
          <CardHeader>
            <CardTitle>Honor Coupon</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmitHonor((data) =>
                honorMutation.mutate(data)
              )}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-2">
                  Coupon Code
                </label>
                <Input
                  placeholder="CP-20240115-1234"
                  {...registerHonor('code')}
                />
                {errorsHonor.code && (
                  <p className="text-sm text-red-500 mt-1">
                    {errorsHonor.code.message}
                  </p>
                )}
              </div>
              <Button type="submit" disabled={honorMutation.isPending}>
                {honorMutation.isPending ? 'Processing...' : 'Honor Coupon'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Issued Coupons</CardTitle>
            </CardHeader>
            <CardContent>
              {history?.issued && history.issued.length > 0 ? (
                <div className="space-y-2">
                  {history.issued.map((coupon: any) => (
                    <div
                      key={coupon.id}
                      className="p-3 bg-gray-50 rounded border"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-mono font-medium">{coupon.code}</p>
                          <p className="text-sm text-gray-600">
                            {coupon.customerName} - {formatCurrency(Number(coupon.amount))}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            coupon.status === 'USED'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {coupon.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">
                  No coupons issued
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Honored Coupons</CardTitle>
            </CardHeader>
            <CardContent>
              {history?.honored && history.honored.length > 0 ? (
                <div className="space-y-2">
                  {history.honored.map((coupon: any) => (
                    <div
                      key={coupon.id}
                      className="p-3 bg-gray-50 rounded border"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-mono font-medium">{coupon.code}</p>
                          <p className="text-sm text-gray-600">
                            {formatCurrency(Number(coupon.amount))} - {formatDate(coupon.usedAt)}
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800">
                          USED
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">
                  No coupons honored
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}



