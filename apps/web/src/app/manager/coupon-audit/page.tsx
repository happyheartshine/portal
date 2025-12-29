'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { managerApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { CheckCircle, XCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CouponAuditPage() {
  const [searchCode, setSearchCode] = useState('');
  const [couponData, setCouponData] = useState<any>(null);

  const searchMutation = useMutation({
    mutationFn: (code: string) => managerApi.searchCoupon(code),
    onSuccess: (response) => {
      setCouponData(response.data);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Coupon not found';
      toast.error(message);
      setCouponData(null);
    },
  });

  const handleSearch = () => {
    if (!searchCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }
    searchMutation.mutate(searchCode.trim());
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Coupon Audit</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Search Coupon Code</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="CP-20240115-1234"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
            />
            <Button 
              onClick={handleSearch}
              disabled={searchMutation.isPending}
            >
              {searchMutation.isPending ? (
                'Searching...'
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {couponData && (
        <Card>
          <CardHeader>
            <CardTitle>Coupon Lifecycle</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status Badge */}
            <div className="flex items-center gap-2">
              {couponData.status === 'USED' ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-yellow-500" />
              )}
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  couponData.status === 'USED'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {couponData.status}
              </span>
            </div>

            {/* Coupon Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Code</div>
                <div className="font-medium">{couponData.code}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Amount</div>
                <div className="font-medium">{formatCurrency(couponData.amount)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Customer Name</div>
                <div className="font-medium">{couponData.customerName}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Server</div>
                <div className="font-medium">{couponData.server}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Category</div>
                <div className="font-medium">{couponData.category}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Zelle Name</div>
                <div className="font-medium">{couponData.zelleName}</div>
              </div>
              <div className="col-span-2">
                <div className="text-sm text-gray-500">Reason</div>
                <div className="font-medium">{couponData.reason}</div>
              </div>
            </div>

            {/* Issued Info */}
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2">Issued By</h3>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Name:</span>
                  <span className="font-medium">{couponData.issuedBy.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Email:</span>
                  <span className="font-medium">{couponData.issuedBy.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Date:</span>
                  <span className="font-medium">
                    {formatDate(couponData.issuedAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Used Info (if applicable) */}
            {couponData.status === 'USED' && couponData.usedBy && (
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Used By</h3>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Name:</span>
                    <span className="font-medium">{couponData.usedBy.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Email:</span>
                    <span className="font-medium">{couponData.usedBy.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Date:</span>
                    <span className="font-medium">
                      {formatDate(couponData.usedAt)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!couponData && !searchMutation.isPending && (
        <Card>
          <CardHeader>
            <CardTitle>Coupon Lifecycle</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-gray-500 py-4">
              Enter a coupon code to view its lifecycle
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}



