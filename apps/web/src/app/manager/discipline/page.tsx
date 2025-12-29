'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { managerApi, adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import toast from 'react-hot-toast';

const warningSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  reason: z.string().min(1, 'Reason is required'),
  note: z.string().optional(),
  deductionAmount: z.number().min(0).optional(),
});

type WarningForm = z.infer<typeof warningSchema>;

export default function DisciplinePage() {
  const queryClient = useQueryClient();
  const { data: users } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => adminApi.getUsers().then((res) => res.data),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<WarningForm>({
    resolver: zodResolver(warningSchema),
  });

  const issueWarningMutation = useMutation({
    mutationFn: (data: WarningForm) => managerApi.issueWarning(data),
    onSuccess: () => {
      toast.success('Warning issued successfully');
      reset();
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to issue warning';
      toast.error(message);
    },
  });

  const onSubmit = (data: WarningForm) => {
    issueWarningMutation.mutate(data);
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Issue Warning</h1>

      <Card>
        <CardHeader>
          <CardTitle>Issue Warning and Optional Deduction</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Employee</label>
              <select
                {...register('userId')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select employee</option>
                {users
                  ?.filter((u: any) => u.role !== 'ADMIN' && u.isActive)
                  .map((user: any) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
              </select>
              {errors.userId && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.userId.message}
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
              <label className="block text-sm font-medium mb-2">
                Note (Optional)
              </label>
              <Input {...register('note')} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Deduction Amount (Optional)
              </label>
              <Input
                type="number"
                step="0.01"
                {...register('deductionAmount', { valueAsNumber: true })}
              />
              {errors.deductionAmount && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.deductionAmount.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              disabled={issueWarningMutation.isPending}
            >
              {issueWarningMutation.isPending
                ? 'Issuing...'
                : 'Issue Warning'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}



