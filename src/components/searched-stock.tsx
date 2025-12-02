'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export interface LocalHistoryEntry {
  id: string;
  stock: string;
  date: string;
  overallScore: number;
  individualScores: { name: string; score: number; weight: number }[];
}

export interface CloudHistoryEntry {
  id: string; // Document ID from Firestore
  stock: string;
  date: string;
  overallScore: number;
  userId: string;
}

export default function SearchedStock() {
  const [localHistory, setLocalHistory] = useState<LocalHistoryEntry[]>([]);
  const [isLocalLoading, setIsLocalLoading] = useState(true);

  // Firestore Logic
  const { firestore, user } = useFirebase();
  const historyQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'searchHistory'),
      where('userId', '==', user.uid)
    );
  }, [firestore, user]);

  const { data: cloudHistory, isLoading: isCloudLoading } = useCollection<CloudHistoryEntry>(historyQuery);

  const sortedCloudHistory = useMemo(() => {
    return cloudHistory ? [...cloudHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];
  }, [cloudHistory]);


  const loadLocalHistory = useCallback(() => {
    setIsLocalLoading(true);
    try {
      const storedHistory = localStorage.getItem('stockSearchHistory');
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory) as LocalHistoryEntry[];
        setLocalHistory(parsedHistory);
      } else {
        setLocalHistory([]);
      }
    } catch (error) {
      console.error("Failed to load history from localStorage:", error);
      setLocalHistory([]);
    } finally {
      setIsLocalLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLocalHistory();
    const handleStorageChange = () => {
      loadLocalHistory();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadLocalHistory]);

  const handleLocalDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); 
    const updatedHistory = localHistory.filter(entry => entry.id !== id);
    localStorage.setItem('stockSearchHistory', JSON.stringify(updatedHistory));
    setLocalHistory(updatedHistory);
  };
  
  const clearLocalHistory = () => {
    localStorage.removeItem('stockSearchHistory');
    setLocalHistory([]);
  };

  const handleCloudDelete = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'searchHistory', id);
    deleteDocumentNonBlocking(docRef);
  };
  
  const clearCloudHistory = () => {
    if (cloudHistory) {
      cloudHistory.forEach(entry => handleCloudDelete(entry.id));
    }
  };


  const getScoreColorClass = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const renderLocalHistory = () => {
    if (isLocalLoading) {
      return (
        <div className="space-y-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      );
    }

    if (localHistory.length > 0) {
      return (
        <Accordion type="single" collapsible className="w-full space-y-2">
          {localHistory.map((entry) => (
            <AccordionItem value={entry.id} key={entry.id} className="border rounded-md px-4 bg-card">
              <AccordionTrigger className="w-full hover:no-underline">
                <div className="flex justify-between items-center w-full">
                  <div className="text-left">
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
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pt-2">
                  <h4 className="font-semibold mb-2">分數細項</h4>
                   <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>項目</TableHead>
                        <TableHead className="text-right">分數</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {entry.individualScores && entry.individualScores.map((item) => (
                        <TableRow key={item.name}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell className={`text-right font-medium ${getScoreColorClass(item.score)}`}>{Math.round(item.score)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="flex justify-end mt-4">
                     <Button variant="destructive" size="sm" onClick={(e) => handleLocalDelete(e, entry.id)}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      刪除此紀錄
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      );
    }
    
    return (
      <p className="text-center text-muted-foreground">
        尚無本機搜尋紀錄。請至「綜合儀表板」開始分析。
      </p>
    );
  };

  const renderCloudHistory = () => {
    if (isCloudLoading) {
      return (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      );
    }

    if (sortedCloudHistory && sortedCloudHistory.length > 0) {
      return (
        <div className="space-y-2">
          {sortedCloudHistory.map((entry) => (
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
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleCloudDelete(entry.id)}>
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
        尚無雲端搜尋紀錄。
      </p>
    );
  };


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
            <div>
                <CardTitle>搜尋紀錄 (Local)</CardTitle>
                <CardDescription>儲存在您瀏覽器中的股票分析紀錄。</CardDescription>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={localHistory.length === 0}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        清除所有本機紀錄
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>確定要清除所有本機紀錄嗎？</AlertDialogTitle>
                    <AlertDialogDescription>
                        這個操作無法復原。這將會永久刪除您儲存在此瀏覽器上的所有分析紀錄。
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction onClick={clearLocalHistory}>確定</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </CardHeader>
        <CardContent>
          {renderLocalHistory()}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex-row items-center justify-between">
            <div>
                <CardTitle>搜尋紀錄 (Cloud)</CardTitle>
                <CardDescription>跨裝置同步的股票分析紀錄。</CardDescription>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={!cloudHistory || cloudHistory.length === 0}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        清除所有雲端紀錄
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
                    <AlertDialogAction onClick={clearCloudHistory}>確定</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </CardHeader>
        <CardContent>
          {renderCloudHistory()}
        </CardContent>
      </Card>
    </div>
  );
}
