
"use client";

import { useState, useContext } from "react";
import { Search, Loader2 } from "lucide-react";
import {
  analyzeStock,
  type StockAnalysisOutput,
} from "@/ai/flows/stock-analyzer-flow";
import { useToast } from "@/hooks/use-toast";
import { StockContext } from "@/contexts/stock-context";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "./ui/skeleton";
import { Progress } from "./ui/progress";

export default function StockQuickView() {
  const { toast } = useToast();
  const { 
    setStock, 
    setAnalysisResult, 
    quickViewResult: analysis, 
    setQuickViewResult: setAnalysis, 
    isAnalyzing: isLoading,
    setIsAnalyzing: setIsLoading,
  } = useContext(StockContext);

  const [stockInput, setStockInput] = useState("");
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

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
    setIsLoading(true);
    setHasAnalyzed(true);
    setAnalysis(null);
    setAnalysisResult('quick-view', null);

    try {
      const result = await analyzeStock({ stock: stockInput });
      setAnalysis(result);
      setAnalysisResult('quick-view', result);
    } catch (error) {
      console.error("Error analyzing stock:", error);
      toast({
        variant: "destructive",
        title: "分析失敗",
        description: "無法取得分析結果，請稍後再試。",
      });
       setAnalysisResult('quick-view', { error: '分析失敗' });
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  const renderAnalysisResult = () => {
    if (!hasAnalyzed && !analysis) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>分析結果</CardTitle>
            <CardDescription>
              輸入股票代號或公司名稱後，點擊「分析」以查看結果。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無分析結果
          </CardContent>
        </Card>
      );
    }
    
    if (isLoading) {
      return (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ))}
          </CardContent>
        </Card>
      );
    }

    if (analysis) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>{stockInput || 'N/A'} 公司分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">【AI 投資潛力分數】</h3>
              <p className="text-xs text-muted-foreground mb-2">此分數由 AI 根據公司業務前景、競爭力及風險等綜合因素生成。</p>
              <div className="flex items-center gap-4">
                <Progress value={analysis.score} className="w-full h-4" indicatorClassName={getScoreColor(analysis.score)} />
                <span className="text-2xl font-bold">{analysis.score}</span>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">【公司概況】</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {analysis.companyOverview}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">【主營業務】</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {analysis.mainBusiness}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">【競爭優勢】</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {analysis.competitiveAdvantage}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">【風險因素】</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {analysis.riskFactors}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">【投資建議】</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {analysis.investmentAdvice}
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground">
              免責聲明：此內容由 AI 生成，僅供參考，不構成任何投資建議。
            </p>
          </CardFooter>
        </Card>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI 快速了解股票</CardTitle>
          <CardDescription>
            輸入股票代號或公司名稱，AI 將為您快速摘要重點資訊。點擊分析後，所有分頁將同步更新。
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
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Search />
              )}
              分析
            </Button>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
