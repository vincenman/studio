"use client";

import { useState, useContext, useEffect } from "react";
import { Loader2, WandSparkles } from "lucide-react";
import {
  screenStocks,
  type StockScreenerOutput,
} from "@/ai/flows/stock-screener-flow";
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
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const DEFAULT_PROMPT = `請幫我篩選符合以下條件的股票：
1. 行業：科技行業
2. 市值：100億-1000億美元
3. 過去3年營收年增長率：超過15%
4. 凈利潤率：超過20%
5. 負債率：低於40%
6. 股價趨勢：過去3個月上升
請列出前5支符合條件的股票，並解釋為什麼它們是好的投資選擇。`;

export default function StockScreener() {
  const { toast } = useToast();
  const { setAnalysisResult, analysisResults, isAnalyzing } = useContext(StockContext);

  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const analysis = analysisResults['stock-screener'] as StockScreenerOutput | null;

  const handleAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請輸入選股條件。",
      });
      return;
    }

    setIsLoading(true);
    setHasAnalyzed(true);
    setAnalysisResult('stock-screener', null);

    try {
      const result = await screenStocks({ prompt });
      setAnalysisResult('stock-screener', result);
    } catch (error) {
      console.error("Error screening stocks:", error);
      setAnalysisResult('stock-screener', { error: '分析失敗' });
      toast({
        variant: "destructive",
        title: "分析失敗",
        description: "無法取得分析結果，請稍後再試。",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreBadgeVariant = (score: number): "default" | "secondary" | "destructive" => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };


  const renderAnalysisResult = () => {
    if (!hasAnalyzed) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>篩選結果</CardTitle>
            <CardDescription>
              編輯或使用預設條件，點擊「開始篩選」以尋找符合您策略的股票。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無篩選結果
          </CardContent>
        </Card>
      );
    }

    if (isLoading || (isAnalyzing && !analysis)) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>AI 正在為您篩選股票...</CardTitle>
            <CardDescription>請稍候，這可能需要一點時間。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2 rounded-lg border p-4">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            ))}
          </CardContent>
        </Card>
      );
    }

    if (analysis) {
       if ('error' in analysis) return <Card><CardHeader><CardTitle>分析失敗</CardTitle></CardHeader><CardContent>無法載入選股結果。</CardContent></Card>;

      return (
        <Card>
          <CardHeader>
            <CardTitle>AI 選股結果</CardTitle>
            <CardDescription>
              根據您的條件，AI 篩選出以下股票：
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {analysis.stocks.length > 0 ? (
              analysis.stocks.map((stock, index) => (
                <div key={index}>
                  <Card className="bg-secondary/50">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-xl">
                          {stock.name} ({stock.symbol})
                        </CardTitle>
                         <Badge variant={getScoreBadgeVariant(stock.score)}>
                          潛力分數: {stock.score}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {stock.reason}
                      </p>
                    </CardContent>
                  </Card>
                  {index < analysis.stocks.length - 1 && <Separator className="my-6" />}
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground">
                找不到符合條件的股票。請嘗試放寬您的篩選條件。
              </p>
            )}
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
          <CardTitle>AI 選股策略</CardTitle>
          <CardDescription>
            您可以自訂選股條件，讓 AI
            為您找出市場中的潛力股。編輯下方的條件，或直接使用預設策略。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalysis} className="space-y-4">
            <Textarea
              placeholder="請輸入您的選股條件..."
              className="min-h-[200px] text-base"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading || isAnalyzing}
            />
            <Button type="submit" disabled={isLoading || isAnalyzing} className="w-full sm:w-auto">
              {isLoading || isAnalyzing ? (
                <Loader2 className="animate-spin" />
              ) : (
                <WandSparkles />
              )}
              開始篩選
            </Button>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
