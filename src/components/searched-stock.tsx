
'use client';

import React from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { Loader2, Trash2 } from 'lucide-react';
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
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, doc } from 'firebase/firestore';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Skeleton } from './ui/skeleton';

export interface HistoryEntry {
  id: string;
  userId: string;
  stock: string;
  date: string;
  overallScore: number;
  individualScores: { name: string; score: number }[];
}

export default function SearchedStock() {
  const { firestore, user, isUserLoading } = useFirebase();

  const historyQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'searchHistory'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );
  }, [firestore, user]);

  const { data: history, isLoading: isHistoryLoading } = useCollection<HistoryEntry>(historyQuery);

  const handleDelete = (id: string) => {
    if (!firestore) return;
    deleteDocumentNonBlocking(doc(firestore, 'searchHistory', id));
  };
  
  const clearHistory = () => {
    if (!history) return;
    history.forEach(entry => handleDelete(entry.id));
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  const renderContent = () => {
    if (isUserLoading || (user && isHistoryLoading)) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      );
    }

    if (!user) {
       return (
        <div className="text-center text-muted-foreground py-8">
            <Loader2 className="mx-auto h-8 w-8 animate-spin" />
            <p className="mt-2">正在載入使用者資訊...</p>
        </div>
       )
    }

    if (history && history.length > 0) {
      return (
        <Accordion type="single" collapsible className="w-full">
          {history.map((entry) => (
            <AccordionItem value={entry.id} key={entry.id}>
              <AccordionTrigger>
                <div className="flex justify-between items-center w-full pr-4">
                  <div className="text-left">
                    <p className="text-lg font-semibold">{entry.stock}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(entry.date), "yyyy年MM月dd日 HH:mm", { locale: zhTW })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">綜合分數</span>
                    <span className="text-2xl font-bold">{entry.overallScore}</span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-2 pl-4 border-l-2 ml-2 relative">
                  {entry.individualScores.map(({name, score}) => (
                       <div key={name} className="space-y-1">
                          <div className="flex justify-between items-center text-sm">
                          <span>{name}</span>
                          <span className="font-semibold">{score}</span>
                          </div>
                          <Progress value={score} indicatorClassName={getScoreColor(score)} className="h-2" />
                      </div>
                  ))}
                  <Button variant="ghost" size="icon" className="absolute top-0 right-0 h-8 w-8" onClick={() => handleDelete(entry.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      );
    }
    
    return (
      <p className="text-center text-muted-foreground">
        尚無搜尋紀錄。請至「綜合儀表板」開始分析。
      </p>
    );
  };


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
            <div>
                <CardTitle>搜尋紀錄</CardTitle>
                <CardDescription>您過去的股票分析紀錄。</CardDescription>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={!history || history.length === 0}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        清除紀錄
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>確定要清除所有紀錄嗎？</AlertDialogTitle>
                    <AlertDialogDescription>
                        這個操作無法復原。這將會永久刪除您所有的分析紀錄。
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
