'use client';

import React, { useMemo } from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { collection, query, where, doc } from 'firebase/firestore';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from './ui/button';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from './ui/skeleton';

export interface CloudHistoryEntry {
  id: string; // Document ID from Firestore
  stock: string;
  date: string;
  overallScore: number;
  userId: string;
}

export default function SearchedStockCloud() {
  const { firestore, user } = useFirebase();

  const historyQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // Removed orderBy to prevent needing a composite index. Sorting is now done on the client.
    return query(
      collection(firestore, 'searchHistory'),
      where('userId', '==', user.uid)
    );
  }, [firestore, user]);

  const { data: history, isLoading } = useCollection<CloudHistoryEntry>(historyQuery);
  
  // Sort the history on the client-side after it's fetched.
  const sortedHistory = useMemo(() => {
    return history ? [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];
  }, [history]);


  const handleDelete = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'searchHistory', id);
    deleteDocumentNonBlocking(docRef);
  };
  
  const clearHistory = () => {
    if (history) {
      history.forEach(entry => handleDelete(entry.id));
    }
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      );
    }

    if (sortedHistory && sortedHistory.length > 0) {
      return (
        <div className="space-y-2">
          {sortedHistory.map((entry) => (
            <Card key={entry.id} className="flex justify-between items-center p-4">
              <div>
                <p className="text-lg font-semibold">{entry.stock}</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(entry.date), "yyyy年MM月dd日 HH:mm", { locale: zhTW })}
                </p>
              </div>
              <div className="flex items-center gap-4">
                 <div className="text-right">
                    <span className="text-sm text-muted-foreground">綜合分數</span>
                    <p className={`text-2xl font-bold ${getScoreColorClass(entry.overallScore)}`}>{entry.overallScore}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(entry.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      );
    }
    
    return (
      <p className="text-center text-muted-foreground">
        尚無雲端搜尋紀錄。請至「綜合儀表板」開始分析。
      </p>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
            <div>
                <CardTitle>搜尋紀錄 (Cloud)</CardTitle>
                <CardDescription>儲存在 Firebase Firestore 的股票分析紀錄。</CardDescription>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={!history || history.length === 0}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        清除所有紀錄
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>確定要清除所有雲端紀錄嗎？</AlertDialogTitle>
                    <AlertDialogDescription>
                        這個操作無法復原。這將會永久刪除您儲存在雲端的所有分析紀錄。
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction onClick={clearHistory}>確定</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
