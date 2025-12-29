'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const purgeSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/, 'Invalid month format (YYYY-MM)'),
});

type PurgeForm = z.infer<typeof purgeSchema>;

export default function AdminPurgePage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PurgeForm>({
    resolver: zodResolver(purgeSchema),
    defaultValues: {
      monthKey: new Date().toISOString().slice(0, 7),
    },
  });

  const purgeMutation = useMutation({
    mutationFn: (data: PurgeForm) => adminApi.purgeData(data.monthKey),
    onSuccess: (response) => {
      toast.success(
        `Purged ${response.data.refundsDeleted} refunds and ${response.data.couponsDeleted} coupons`
      );
      reset();
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || 'Failed to purge data'
      );
    },
  });

  const onSubmit = (data: PurgeForm) => {
    if (
      confirm(
        `Are you sure you want to purge all refund and coupon data for ${data.monthKey}? This action cannot be undone.`
      )
    ) {
      purgeMutation.mutate(data);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Data Purge</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Purge Month Data</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Month (YYYY-MM)
              </label>
              <Input
                type="month"
                {...register('monthKey')}
                max={new Date().toISOString().slice(0, 7)}
              />
              {errors.monthKey && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.monthKey.message}
                </p>
              )}
              <p className="text-sm text-gray-600 mt-1">
                This will delete all refund requests and coupons for the selected month.
                This action cannot be undone.
              </p>
            </div>
            <Button
              type="submit"
              variant="destructive"
              disabled={purgeMutation.isPending}
            >
              {purgeMutation.isPending ? 'Purging...' : 'Purge Data'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Purge Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-4">
            Purge logs will be displayed here
          </p>
        </CardContent>
      </Card>
    </div>
  );
}



