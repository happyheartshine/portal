'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Calendar } from 'lucide-react';

export default function AttendancePage() {
  const queryClient = useQueryClient();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const { data: attendance, isLoading } = useQuery({
    queryKey: ['attendance', currentMonth],
    queryFn: () => employeeApi.getAttendance(currentMonth).then((res) => res.data),
  });

  const markAttendanceMutation = useMutation({
    mutationFn: () => employeeApi.markAttendance(),
    onSuccess: () => {
      toast.success('Attendance marked successfully');
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
    onError: () => {
      toast.error('Failed to mark attendance');
    },
  });

  const today = new Date().toISOString().slice(0, 10);
  const isMarkedToday = attendance?.some((a: any) => a.dateKey === today);

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Attendance</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Mark Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => markAttendanceMutation.mutate()}
            disabled={isMarkedToday || markAttendanceMutation.isPending}
            className="w-full"
          >
            {isMarkedToday ? (
              <>
                <Calendar className="w-4 h-4 mr-2" />
                Already Marked Today
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4 mr-2" />
                Mark Attendance for Today
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Attendance History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="space-y-2">
              {attendance && attendance.length > 0 ? (
                attendance.map((record: any) => (
                  <div
                    key={record.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded"
                  >
                    <span>{formatDate(record.dateKey)}</span>
                    <span className="text-sm text-gray-600">
                      {new Date(record.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">
                  No attendance records for this month
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



