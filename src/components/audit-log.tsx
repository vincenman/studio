'use client';

import React, { useMemo } from 'react';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from './ui/skeleton';

interface AuditLogEntry {
  id: string;
  name: string;
  email: string;
  userId: string;
  loginAt: Timestamp;
}

export default function AuditLog() {
  const { firestore } = useFirebase();

  const auditLogQuery = useMemoFirebase(
    () => {
      if (!firestore) return null;
      return query(collection(firestore, 'auditLog'), orderBy('loginAt', 'desc'));
    },
    [firestore]
  );

  const { data: logEntries, isLoading, error } = useCollection<AuditLogEntry>(auditLogQuery);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-500">
          <p>讀取登入紀錄時發生錯誤。</p>
          <p className="text-sm text-muted-foreground">{error.message}</p>
        </div>
      );
    }

    if (!logEntries || logEntries.length === 0) {
      return (
        <p className="text-center text-muted-foreground">
          目前沒有任何使用者登入紀錄。
        </p>
      );
    }

    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>使用者名稱</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>登入時間</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logEntries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="font-medium">{entry.name || 'N/A'}</TableCell>
                <TableCell>{entry.email}</TableCell>
                <TableCell>
                  {entry.loginAt
                    ? format(entry.loginAt.toDate(), "yyyy年MM月dd日 HH:mm:ss", { locale: zhTW })
                    : 'N/A'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>使用者登入紀錄</CardTitle>
        <CardDescription>此處顯示所有使用者的登入時間與資訊。僅限管理員查看。</CardDescription>
      </CardHeader>
      <CardContent>
        {renderContent()}
      </CardContent>
    </Card>
  );
}
