'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export default function WarningsPage() {
  const queryClient = useQueryClient();

  const { data: warnings, isLoading } = useQuery({
    queryKey: ['warnings'],
    queryFn: () => employeeApi.getWarnings().then((res) => res.data),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => employeeApi.markWarningRead(id),
    onSuccess: () => {
      toast.success('Warning marked as read');
      queryClient.invalidateQueries({ queryKey: ['warnings'] });
    },
    onError: () => {
      toast.error('Failed to mark warning as read');
    },
  });

  const unreadWarnings = warnings?.filter((w: any) => !w.isRead) || [];
  const readWarnings = warnings?.filter((w: any) => w.isRead) || [];

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Warnings</h1>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div className="space-y-6">
          {unreadWarnings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  Unread Warnings ({unreadWarnings.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {unreadWarnings.map((warning: any) => (
                    <div
                      key={warning.id}
                      className="p-4 bg-yellow-50 border border-yellow-200 rounded"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium">{warning.reason}</p>
                          <p className="text-sm text-gray-600 mt-1">
                            {warning.sourceTag}
                          </p>
                          {warning.note && (
                            <p className="text-sm text-gray-600 mt-1">
                              {warning.note}
                            </p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          onClick={() => markReadMutation.mutate(warning.id)}
                          disabled={markReadMutation.isPending}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Mark Read
                        </Button>
                      </div>
                      {warning.deductionAmount && (
                        <p className="text-sm text-red-600 mt-2">
                          Deduction: ${Number(warning.deductionAmount).toFixed(2)}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        {formatDate(warning.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {readWarnings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Read Warnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {readWarnings.map((warning: any) => (
                    <div
                      key={warning.id}
                      className="p-4 bg-gray-50 border rounded"
                    >
                      <div>
                        <p className="font-medium">{warning.reason}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {warning.sourceTag}
                        </p>
                        {warning.note && (
                          <p className="text-sm text-gray-600 mt-1">
                            {warning.note}
                          </p>
                        )}
                      </div>
                      {warning.deductionAmount && (
                        <p className="text-sm text-red-600 mt-2">
                          Deduction: ${Number(warning.deductionAmount).toFixed(2)}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Read on {formatDate(warning.readAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {warnings?.length === 0 && (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-gray-500">
                  No warnings found
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}



