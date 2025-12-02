
"use client";

import Image from "next/image";
import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import {
  analyzeStock,
  type StockAnalysisOutput,
} from "@/ai/flows/stock-analyzer-flow";
import { useToast } from "@/hooks/use-toast";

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
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Skeleton } from "./ui/skeleton";
import { Progress } from "./ui/progress";

export default function StockQuickView() {
  const companyLogo = PlaceHolderImages[0];
  const { toast } = useToast();

  const [stockInput, setStockInput] = useState("");
  const [analysis, setAnalysis] = useState<StockAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [initialState, setInitialState] = useState(true);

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

    setIsLoading(true);
    setInitialState(false);
    setAnalysis(null);

    try {
      const result = await analyzeStock({ stock: stockInput });
      setAnalysis(result);
    } catch (error) {
      console.error("Error analyzing stock:", error);
      toast({
        variant: "destructive",
        title: "分析失敗",
        description: "無法取得分析結果，請稍後再試。",
      });
      setInitialState(true);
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
    if (initialState) {
      return (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start gap-4">
            {companyLogo && (
              <Image
                src={companyLogo.imageUrl}
                alt={companyLogo.description}
                width={64}
                height={64}
                className="rounded-lg border"
                data-ai-hint={companyLogo.imageHint}
              />
            )}
            <div className="flex-1">
              <CardTitle>台灣積體電路製造股份有限公司 (2330)</CardTitle>
              <CardDescription>半導體產業的全球領導者</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">AI 摘要</h3>
              <p className="text-sm text-muted-foreground">
                台灣積體電路製造股份有限公司（TSMC）是全球最大的專業積體電路製造服務（晶圓代工）企業，總部與主要工廠位於台灣新竹科學園區。TSMC
                提供最先進的製程技術，其客戶涵蓋全球各大無廠半導體公司。近期，在
                AI 晶片需求帶動下，營收表現強勁，未來展望樂觀。
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">股價</p>
                <p className="text-2xl font-bold">NT$ 920</p>
              </div>
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">漲跌</p>
                <p className="text-2xl font-bold text-red-600">-5 (-0.54%)</p>
              </div>
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">本益比</p>
                <p className="text-2xl font-bold">30.5</p>
              </div>
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">市值</p>
                <p className="text-2xl font-bold">23.86 兆</p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground">
              資料更新時間：2024-07-26 14:30 PM。此為範例資料。
            </p>
          </CardFooter>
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
            <CardTitle>{stockInput} 公司分析</CardTitle>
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
          <CardTitle>快速了解股票</CardTitle>
          <CardDescription>
            輸入股票代號或公司名稱，AI 將為您快速摘要重點資訊。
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
