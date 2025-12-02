
"use client";

import { useContext } from "react";
import { StockContext } from "@/contexts/stock-context";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "./ui/skeleton";
import { Progress } from "./ui/progress";

export default function StockQuickView() {
  const { 
    stock,
    quickViewResult: analysis, 
    isAnalyzing,
  } = useContext(StockContext);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  if (!stock) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>AI 快速了解股票</CardTitle>
          <CardDescription>
            請先至「綜合儀表板」分頁輸入股票代號並進行分析。
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground">
          尚無分析結果
        </CardContent>
      </Card>
    );
  }
    
  if (isAnalyzing && !analysis) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>AI 快速了解股票</CardTitle>
            <CardDescription>正在為您分析 {stock}...</CardDescription>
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
    if ('error' in analysis) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>分析失敗</CardTitle>
                    <CardDescription>無法載入 {stock} 的公司分析。</CardDescription>
                </CardHeader>
             </Card>
        )
    }
    return (
      <Card>
        <CardHeader>
          <CardTitle>{stock} 公司分析</CardTitle>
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

  return (
     <Card>
        <CardHeader>
            <CardTitle>AI 快速了解股票</CardTitle>
            <CardDescription>
                請先至「綜合儀表板」分頁輸入股票代號並進行分析。
            </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground">
            尚無分析結果
        </CardContent>
    </Card>
  );
}
