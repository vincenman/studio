'use client';

import { useContext, useMemo, useState, useEffect } from 'react';
import { StockContext } from '@/contexts/stock-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Loader2, Search, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { analyzeStock } from '@/ai/flows/stock-analyzer-flow';
import type { HistoryEntry } from './searched-stock';
import { useFirebase } from '@/firebase';

const SCORE_CONFIG = {
    'quick-view': { name: '投資潛力', weight: 0.2 },
    'financial-report': { name: '損益表現', weight: 0.15 },
    'balance-sheet': { name: '資產健康', weight: 0.15 },
    'cash-flow': { name: '現金流狀況', weight: 0.15 },
    'news-sentiment': { name: '新聞情緒', weight: 0.1, transform: (val: number) => val * 10 },
    'technical-analysis': { name: '技術面', weight: 0.1 },
    'risk-assessment': { name: '風險水平', weight: 0.15, inverse: true },
};

type ScoreKey = keyof typeof SCORE_CONFIG;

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
  const { isUserLoading } = useFirebase();

  const handleAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockInput.trim()) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請輸入美國股票代號或公司名稱。",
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
    }
  };

  const { totalScore, individualScores } = useMemo(() => {
    const scores: { name: string; score: number; weight: number }[] = [];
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
      const newHistoryEntry: HistoryEntry = {
        id: `${new Date().toISOString()}-${Math.random()}`,
        stock: stock,
        date: new Date().toISOString(),
        overallScore: totalScore,
        individualScores: individualScores,
      };

      try {
        const history = JSON.parse(localStorage.getItem('stockSearchHistory') || '[]') as HistoryEntry[];
        
        const updatedHistory = [newHistoryEntry, ...history];
        localStorage.setItem('stockSearchHistory', JSON.stringify(updatedHistory));
        // Manually dispatch a storage event to notify other components
        window.dispatchEvent(new Event('storage'));
        
      } catch (error) {
        console.error("Failed to save to localStorage:", error);
        toast({
          variant: "destructive",
          title: "無法儲存紀錄",
          description: "無法將分析紀錄儲存到您的瀏覽器。",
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
          <CardTitle>歡迎來到 AI 美股洞察 (US Stocks Only)</CardTitle>
          <CardDescription>
            輸入美國股票代號或公司名稱，AI 將為您進行全方位的分析。
          </CardDescription>
        </CardHeader>
        <CardContent>
           <form
            onSubmit={handleAnalysis}
            className="flex w-full max-w-lg items-center space-x-2"
          >
            <Input
              type="text"
              placeholder="例如：AAPL 或 Apple"
              className="flex-1"
              value={stockInput}
              onChange={(e) => setStockInput(e.target.value)}
              disabled={isAnalyzing || isUserLoading}
            />
            <Button type="submit" disabled={isAnalyzing || isUserLoading}>
              {isAnalyzing || isUserLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Search />
              )}
              分析
            </Button>
          </form>
           {isUserLoading && <p className="text-sm text-muted-foreground mt-2">正在初始化使用者資訊...</p>}
        </CardContent>
      </Card>
  );

  const allPossibleScores = useMemo(() => Object.keys(SCORE_CONFIG) as ScoreKey[], []);

  const renderScoreStatus = () => {
    const allResults = { ...analysisResults, 'quick-view': quickViewResult };

    return allPossibleScores.map((key) => {
      const config = SCORE_CONFIG[key];
      const result = allResults[key];
      const hasResult = result !== null && result !== undefined;
      const hasError = hasResult && 'error' in result;
      const isComplete = hasResult;
      
      let scoreValue: number | null = null;
      if(isComplete && !hasError) {
         if ('score' in result && typeof result.score === 'number') {
            scoreValue = result.score;
            if (config.transform) scoreValue = config.transform(scoreValue);
            if (config.inverse) scoreValue = 100 - scoreValue;
        } else if (key === 'news-sentiment' && 'sentimentScore' in result && typeof result.sentimentScore === 'number') {
            scoreValue = result.sentimentScore * 10;
        }
      }

      const statusIcon = () => {
        if (isAnalyzing && !isComplete) {
          return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
        }
        if (hasError) {
          return <XCircle className="h-4 w-4 text-red-500" />;
        }
        if (isComplete) {
          return <CheckCircle className="h-4 w-4 text-green-500" />;
        }
        return <div className="h-4 w-4" />; // Placeholder
      };

      return (
        <div key={key} className="space-y-1">
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2">
              {statusIcon()}
              <span>{config.name}</span>
            </div>
            {isComplete && !hasError && scoreValue !== null && <span className="font-semibold">{Math.round(scoreValue)}</span>}
          </div>
          {isComplete && !hasError && scoreValue !== null ? (
            <Progress value={scoreValue} indicatorClassName={getScoreColor(scoreValue)} className="h-2" />
          ) : (
            <Progress value={0} className="h-2 bg-muted/50" />
          )}
        </div>
      );
    });
  };

  if (!stock) {
    return renderInitialState();
  }
  
  if (isAnalyzing && !quickViewResult) {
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
                    <div className="space-y-4 pt-4">
                      {Object.values(SCORE_CONFIG).map(config => (
                        <div key={config.name} className='flex items-center gap-2'>
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                          <span className='text-sm'>{config.name}</span>
                        </div>
                      ))}
                    </div>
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
          <CardDescription>以下為各個分析模組的獨立評分與進度。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {renderScoreStatus()}
        </CardContent>
      </Card>
    </div>
  );
}
