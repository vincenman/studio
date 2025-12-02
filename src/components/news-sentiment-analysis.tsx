"use client";

import { useState, useContext, useEffect } from "react";
import { Loader2, Search } from "lucide-react";
import {
  analyzeNewsSentiment,
  type NewsSentimentAnalysisOutput,
} from "@/ai/flows/news-sentiment-analyzer-flow";
import { useToast } from "@/hooks/use-toast";
import { StockContext } from "@/contexts/stock-context";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";
import { Progress } from "./ui/progress";

type Sentiment = "Positive" | "Negative" | "Neutral";

export default function NewsSentimentAnalysis() {
  const { toast } = useToast();
  const { stock, setAnalysisResult, analysisResults, isAnalyzing } = useContext(StockContext);
  
  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const analysis = analysisResults['news-sentiment'] as NewsSentimentAnalysisOutput | null;

  const handleAnalysis = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!stock) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請先在「AI 快速了解股票」分頁輸入股票代號。",
      });
      return;
    }

    setIsLoading(true);
    setHasAnalyzed(true);
    setAnalysisResult('news-sentiment', null);

    try {
      const result = await analyzeNewsSentiment({ stock });
      setAnalysisResult('news-sentiment', result);
    } catch (error) {
      console.error("Error analyzing news sentiment:", error);
      setAnalysisResult('news-sentiment', { error: '分析失敗' });
      toast({
        variant: "destructive",
        title: "分析失敗",
        description: "無法取得分析結果，請稍後再試。",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    setHasAnalyzed(false);
  }, [stock]);

  const getBadgeVariant = (sentiment: Sentiment) => {
    switch (sentiment) {
      case "Positive":
        return "default";
      case "Negative":
        return "destructive";
      case "Neutral":
        return "secondary";
    }
  };

  const getSentimentText = (sentiment: Sentiment) => {
    switch (sentiment) {
      case "Positive":
        return "正面";
      case "Negative":
        return "負面";
      case "Neutral":
        return "中性";
    }
  };

  const renderAnalysisResult = () => {
    if (!stock) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>AI 新聞情緒分析</CardTitle>
            <CardDescription>
               請先至「AI 快速了解股票」分頁輸入股票代號並進行分析。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無分析結果
          </CardContent>
        </Card>
      );
    }

    if (!hasAnalyzed) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>分析結果</CardTitle>
            <CardDescription>
              點擊「分析新聞」以查看 {stock} 的新聞情緒。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無分析結果
          </CardContent>
        </Card>
      );
    }

    if (isLoading || (isAnalyzing && !analysis)) {
      return (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      );
    }

    if (analysis) {
       if ('error' in analysis) return <Card><CardHeader><CardTitle>分析失敗</CardTitle></CardHeader><CardContent>無法載入新聞情緒分析。</CardContent></Card>;

      const chartData = [
        { name: "正面", value: analysis.sentimentProportions.positive, fill: "hsl(var(--chart-2))" },
        { name: "中性", value: analysis.sentimentProportions.neutral, fill: "hsl(var(--muted))" },
        { name: "負面", value: analysis.sentimentProportions.negative, fill: "hsl(var(--destructive))" },
      ];
      const scoreColor = analysis.sentimentScore >= 7 ? "bg-green-500" : analysis.sentimentScore >= 4 ? "bg-yellow-500" : "bg-red-500";


      return (
        <Card>
          <CardHeader>
            <CardTitle>{stock} - 新聞情緒分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">【情緒分佈】</h3>
                <ChartContainer config={{}} className="mx-auto aspect-square h-[250px]">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">【AI 情緒評分】</h3>
                  <p className="text-xs text-muted-foreground mb-2">分數越高，市場情緒越正面 (0-10分)。</p>
                  <div className="flex items-center gap-4">
                     <Progress value={analysis.sentimentScore * 10} className="w-full h-4" indicatorClassName={scoreColor} />
                    <span className="text-2xl font-bold">{analysis.sentimentScore.toFixed(1)}</span>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">【股價影響預測】</h3>
                  <p className="text-sm text-muted-foreground">{analysis.stockImpactPrediction}</p>
                </div>
              </div>
            </div>

            <Separator />
            
            <div>
              <h3 className="font-semibold mb-4 text-lg">【重要新聞摘要】</h3>
              <div className="space-y-4">
                {analysis.topNews.map((item, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-base leading-snug">{item.title}</CardTitle>
                          <CardDescription className="pt-1">{item.source}</CardDescription>
                        </div>
                        <Badge variant={getBadgeVariant(item.sentiment)}>
                          {getSentimentText(item.sentiment)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{item.summary}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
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
          <CardTitle>AI 新聞情緒分析</CardTitle>
          <CardDescription>
            AI 將分析 {stock ? `${stock} 的` : ''} 相關新聞，並判斷市場情緒。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalysis} className="flex w-full max-w-lg items-center space-x-2">
            <Button type="submit" disabled={isLoading || isAnalyzing || !stock}>
              {isLoading || isAnalyzing ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Search className="mr-2 h-4 w-4" />
              )}
              分析新聞
            </Button>
          </form>
        </CardContent>
      </Card>
      
      {renderAnalysisResult()}
    </div>
  );
}
