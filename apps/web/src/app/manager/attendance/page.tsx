'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { managerApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { CheckCircle, XCircle } from 'lucide-react';

export default function ManagerAttendancePage() {
  const { data: attendance, isLoading } = useQuery({
    queryKey: ['managerTeamAttendance'],
    queryFn: () => managerApi.getTeamAttendanceToday().then((res) => res.data),
  });

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Team Attendance</h1>

      <Card>
        <CardHeader>
          <CardTitle>Today's Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : attendance && attendance.length > 0 ? (
            <div className="space-y-4">
              {attendance.map((member: any) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="font-medium">{member.name}</div>
                    <div className="text-sm text-gray-500">{member.email}</div>
                    <div className="text-xs text-gray-400 capitalize">
                      {member.role.toLowerCase()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {member.hasMarkedAttendance ? (
                      <>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <div className="text-right">
                          <div className="text-sm font-medium text-green-600">
                            Present
                          </div>
                          <div className="text-xs text-gray-500">
                            {member.markedAt
                              ? new Date(member.markedAt).toLocaleTimeString(
                                  'en-US',
                                  {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }
                                )
                              : ''}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-gray-400" />
                        <div className="text-sm font-medium text-gray-500">
                          Not marked
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">
              No team members found
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



