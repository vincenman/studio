'use client';

import { useContext, useMemo, useState, useEffect } from 'react';
import { StockContext } from '@/contexts/stock-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Loader2, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { analyzeStock } from '@/ai/flows/stock-analyzer-flow';
import type { HistoryEntry } from './searched-stock';

const SCORE_CONFIG = {
    'quick-view': { name: '投資潛力', weight: 0.2 },
    'financial-report': { name: '損益表現', weight: 0.15 },
    'balance-sheet': { name: '資產健康', weight: 0.15 },
    'cash-flow': { name: '現金流狀況', weight: 0.15 },
    'news-sentiment': { name: '新聞情緒', weight: 0.1, transform: (val: number) => val * 10 },
    'technical-analysis': { name: '技術面', weight: 0.1 },
    'risk-assessment': { name: '風險水平', weight: 0.15, inverse: true },
};

export default function ComprehensiveDashboard() {
  const { 
    stock, 
    setStock,
    analysisResults, 
    isAnalyzing,
    setIsAnalyzing,
    quickViewResult,
    setQuickViewResult,
    setAnalysisResult,
  } = useContext(StockContext);
  
  const [stockInput, setStockInput] = useState("");
  const { toast } = useToast();

  const handleAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockInput.trim()) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請輸入股票代號或公司名稱。",
      });
      return;
    }
    
    setStock(stockInput);
    setIsAnalyzing(true);
    setQuickViewResult(null);
    setAnalysisResult('quick-view', null);

    try {
      const result = await analyzeStock({ stock: stockInput });
      setQuickViewResult(result);
      setAnalysisResult('quick-view', result);
    } catch (error) {
      console.error("Error analyzing stock:", error);
      toast({
        variant: "destructive",
        title: "分析失敗",
        description: "無法取得分析結果，請稍後再試。",
      });
       setAnalysisResult('quick-view', { error: '分析失敗' });
       // Still trigger other analyses even if quick view fails
       setIsAnalyzing(true);
    } finally {
      // Let the context handle turning this off after all analyses are done
    }
  };


  const { totalScore, individualScores } = useMemo(() => {
    const scores: { name: string, score: number, weight: number }[] = [];
    let totalWeightedScore = 0;
    let totalWeight = 0;

    const allResults = { ...analysisResults, 'quick-view': quickViewResult };

    for (const key in SCORE_CONFIG) {
        const config = SCORE_CONFIG[key as keyof typeof SCORE_CONFIG];
        const result = allResults[key as keyof typeof allResults];

        if (result && 'score' in result && typeof result.score === 'number') {
            let score = result.score;
            if (config.transform) {
                score = config.transform(score);
            }
            if (config.inverse) {
                score = 100 - score;
            }
            scores.push({ name: config.name, score, weight: config.weight });
            totalWeightedScore += score * config.weight;
            totalWeight += config.weight;
        } else if (key === 'news-sentiment' && result && 'sentimentScore' in result && typeof result.sentimentScore === 'number') {
            // Special handling for news sentiment score which is 0-10
            const score = result.sentimentScore * 10;
            scores.push({ name: config.name, score, weight: config.weight });
            totalWeightedScore += score * config.weight;
            totalWeight += config.weight;
        }
    }
    
    const finalScore = totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 0;
    
    return { totalScore: finalScore, individualScores: scores };
  }, [analysisResults, quickViewResult]);

  useEffect(() => {
    if (!isAnalyzing && stock && individualScores.length > 0) {
      try {
        const newHistoryEntry: HistoryEntry = {
          id: new Date().toISOString(),
          stock: stock,
          date: new Date().toISOString(),
          overallScore: totalScore,
          individualScores: individualScores.map(s => ({ name: s.name, score: Math.round(s.score) })),
        };

        const existingHistoryJSON = localStorage.getItem('stockSearchHistory');
        const existingHistory: HistoryEntry[] = existingHistoryJSON ? JSON.parse(existingHistoryJSON) : [];
        
        const updatedHistory = [newHistoryEntry, ...existingHistory];
        
        localStorage.setItem('stockSearchHistory', JSON.stringify(updatedHistory));

      } catch (error) {
        console.error("Failed to save to localStorage", error);
        toast({
            variant: "destructive",
            title: "無法儲存紀錄",
            description: "無法將此次分析儲存至您的瀏覽器。",
        });
      }
    }
  }, [isAnalyzing, stock, individualScores, totalScore, toast]);


  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const renderInitialState = () => (
     <Card>
        <CardHeader>
          <CardTitle>歡迎來到 AI 股票洞察</CardTitle>
          <CardDescription>
            輸入股票代號或公司名稱，AI 將為您進行全方位的分析。
          </CardDescription>
        </CardHeader>
        <CardContent>
           <form
            onSubmit={handleAnalysis}
            className="flex w-full max-w-lg items-center space-x-2"
          >
            <Input
              type="text"
              placeholder="例如：2330 或 台積電"
              className="flex-1"
              value={stockInput}
              onChange={(e) => setStockInput(e.target.value)}
              disabled={isAnalyzing}
            />
            <Button type="submit" disabled={isAnalyzing}>
              {isAnalyzing ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Search />
              )}
              分析
            </Button>
          </form>
        </CardContent>
      </Card>
  );

  if (!stock) {
    return renderInitialState();
  }
  
  if (isAnalyzing && individualScores.length === 0) {
      return (
        <div className="space-y-6">
            {renderInitialState()}
            <Card>
                <CardHeader>
                    <CardTitle>正在為 {stock} 產生綜合儀表板...</CardTitle>
                    <CardDescription>AI 正在從各個面向分析這支股票，請稍候。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </CardContent>
            </Card>
        </div>
      )
  }

  return (
    <div className="space-y-6">
       {renderInitialState()}

      <Card className="text-center">
        <CardHeader>
          <CardTitle className="text-3xl">{stock} - AI 綜合潛力總分</CardTitle>
          <CardDescription>此分數由 AI 綜合基本面、技術面、新聞情緒、風險等多個維度計算得出。</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`mx-auto flex h-48 w-48 items-center justify-center rounded-full border-8 ${
              totalScore >= 80 ? 'border-green-500' : totalScore >= 60 ? 'border-yellow-500' : 'border-red-500'
            }`}
          >
            <span className="text-6xl font-bold">{totalScore}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>各項分析分數</CardTitle>
          <CardDescription>以下為各個分析模組的獨立評分。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {isAnalyzing && <div className="text-sm text-muted-foreground">正在更新部分資料...</div>}
            {individualScores.length > 0 ? (
                individualScores.map(({ name, score }) => (
                    <div key={name} className="space-y-1">
                        <div className="flex justify-between items-center text-sm">
                        <span>{name}</span>
                        <span className="font-semibold">{Math.round(score)}</span>
                        </div>
                        <Progress value={score} indicatorClassName={getScoreColor(score)} className="h-2" />
                    </div>
                ))
            ) : (
                <div className="text-center text-muted-foreground">
                    {!isAnalyzing && "沒有足夠的數據來計算綜合分數。請嘗試分析更多面向。"}
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
