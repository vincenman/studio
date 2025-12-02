"use client";

import { useState, useContext, useEffect } from "react";
import { Loader2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  assessRisk,
  type RiskAssessmentOutput,
} from "@/ai/flows/risk-assessment-flow";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "./ui/separator";
import { Progress } from "./ui/progress";

export default function RiskAssessment() {
  const { toast } = useToast();
  const { stock, setAnalysisResult, analysisResults, isAnalyzing } = useContext(StockContext);

  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const analysis = analysisResults['risk-assessment'] as RiskAssessmentOutput | null;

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
    setAnalysisResult('risk-assessment', null);

    try {
      const result = await assessRisk({ stock });
      setAnalysisResult('risk-assessment', result);
    } catch (error) {
      console.error("Error assessing risk:", error);
      setAnalysisResult('risk-assessment', { error: '分析失敗' });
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

  const getScoreColor = (score: number) => {
    if (score <= 30) return "bg-green-500";
    if (score <= 60) return "bg-yellow-500";
    return "bg-red-500";
  };
  
  const RiskScoreCard = ({ title, score, analysis }: { title: string, score: number, analysis: string }) => (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Progress value={score} className="w-full h-3" indicatorClassName={getScoreColor(score)} />
          <span className="text-xl font-bold">{score}</span>
        </div>
        <p className="text-sm text-muted-foreground">{analysis}</p>
      </CardContent>
    </Card>
  );

  const renderAnalysisResult = () => {
    if (!stock) {
       return (
        <Card>
          <CardHeader>
            <CardTitle>AI 風險評估</CardTitle>
            <CardDescription>
               請先至「AI 快速了解股票」分頁輸入股票代號並進行分析。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無評估結果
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
              點擊「開始評估」以查看 {stock} 的風險評估。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無評估結果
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
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      );
    }

    if (analysis) {
       if ('error' in analysis) return <Card><CardHeader><CardTitle>分析失敗</CardTitle></CardHeader><CardContent>無法載入風險評估。</CardContent></Card>;
      
      return (
        <Card>
          <CardHeader>
            <CardTitle>{stock} 投資風險評估</CardTitle>
            <CardDescription>AI 對該股票的綜合風險評級為 <span className="font-bold text-lg">{analysis.scores.overallRisk}</span> 分 (分數越高風險越大)。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-4 text-lg">各項風險評分</h3>
              <div className="space-y-4">
                <RiskScoreCard title="市場風險" score={analysis.scores.marketRisk} analysis={analysis.analysis.marketRisk} />
                <RiskScoreCard title="信用風險" score={analysis.scores.creditRisk} analysis={analysis.analysis.creditRisk} />
                <RiskScoreCard title="流動性風險" score={analysis.scores.liquidityRisk} analysis={analysis.analysis.liquidityRisk} />
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-2 text-lg">【AI 風險管理建議】</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{analysis.riskManagementAdvice}</p>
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
          <CardTitle>AI 風險評估</CardTitle>
          <CardDescription>
            AI 將評估 {stock ? `${stock} 的` : ''} 投資風險並提供管理建議。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAnalysis}
            className="flex w-full max-w-lg items-center space-x-2"
          >
            <Button type="submit" disabled={isLoading || isAnalyzing || !stock}>
              {isLoading || isAnalyzing ? <Loader2 className="animate-spin" /> : <Search />}
              開始評估
            </Button>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
