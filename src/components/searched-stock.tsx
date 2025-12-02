'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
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

export interface HistoryEntry {
  id: string;
  stock: string;
  date: string;
  overallScore: number;
}

export default function SearchedStock() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = useCallback(() => {
    setIsLoading(true);
    try {
      const storedHistory = localStorage.getItem('stockSearchHistory');
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory) as HistoryEntry[];
        setHistory(parsedHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      } else {
        setHistory([]);
      }
    } catch (error) {
      console.error("Failed to load history from localStorage:", error);
      setHistory([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
    // Add event listener to update if another tab changes localStorage
    window.addEventListener('storage', loadHistory);
    return () => {
      window.removeEventListener('storage', loadHistory);
    };
  }, [loadHistory]);

  const handleDelete = (id: string) => {
    const updatedHistory = history.filter(entry => entry.id !== id);
    localStorage.setItem('stockSearchHistory', JSON.stringify(updatedHistory));
    setHistory(updatedHistory);
  };
  
  const clearHistory = () => {
    localStorage.removeItem('stockSearchHistory');
    setHistory([]);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      );
    }

    if (history.length > 0) {
      return (
        <div className="space-y-2">
          {history.map((entry) => (
            <Card key={entry.id} className="flex justify-between items-center p-4">
              <div className="text-left">
                <p className="text-lg font-semibold">{entry.stock}</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(entry.date), "yyyy年MM月dd日 HH:mm", { locale: zhTW })}
                </p>
              </div>
              <div className="flex items-center gap-4">
                 <div className="text-right">
                    <span className="text-sm text-muted-foreground">綜合分數</span>
                    <p className="text-2xl font-bold">{entry.overallScore}</p>
                 </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(entry.id)}>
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
                    <Button variant="destructive" size="sm" disabled={history.length === 0}>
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
