"use client";

import { useState, useContext, useEffect } from "react";
import { Loader2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  analyzeValuation,
  type ValuationAnalysisOutput,
} from "@/ai/flows/valuation-analysis-flow";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "./ui/separator";
import { Label } from "./ui/label";

const ValuationCard = ({ title, value, analysis }: { title: string, value: string, analysis: string }) => (
  <Card>
    <CardHeader>
      <div className="flex justify-between items-baseline">
        <CardTitle className="text-lg">{title}</CardTitle>
        <span className="text-2xl font-bold text-primary">{value}</span>
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-sm text-muted-foreground">{analysis}</p>
    </CardContent>
  </Card>
);

export default function ValuationAnalysis() {
  const { toast } = useToast();
  const { stock, setAnalysisResult, analysisResults, isAnalyzing, stockPrice, setStockPrice } = useContext(StockContext);
  
  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [priceInput, setPriceInput] = useState("");
  
  const analysis = analysisResults['valuation-analysis'] as ValuationAnalysisOutput | null;

  useEffect(() => {
    setHasAnalyzed(false);
    setPriceInput("");
  }, [stock]);

  useEffect(() => {
    if (stockPrice) {
      setPriceInput(stockPrice.toString());
    }
  }, [stockPrice]);

  const handleAnalysis = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!stock) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請先在綜合儀表板分頁設定股票代號。",
      });
      return;
    }
    if (!priceInput || isNaN(parseFloat(priceInput))) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請輸入有效的目前股價。",
      });
      return;
    }

    setIsLoading(true);
    setHasAnalyzed(true);
    setAnalysisResult('valuation-analysis', null);
    const currentPrice = parseFloat(priceInput);
    setStockPrice(currentPrice);

    try {
      const result = await analyzeValuation({ stock, price: currentPrice });
      setAnalysisResult('valuation-analysis', result);
    } catch (error) {
      console.error("Error analyzing valuation:", error);
      setAnalysisResult('valuation-analysis', { error: '分析失敗' });
      toast({
        variant: "destructive",
        title: "分析失敗",
        description: "無法取得分析結果，請稍後再試。",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderAnalysisResult = () => {
    if (!stock) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>AI 估值分析</CardTitle>
            <CardDescription>
              請先至綜合儀表板分頁輸入股票代號並進行分析。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無估值結果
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
              輸入 {stock} 的目前股價，然後點擊「開始估值」。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無估值結果
          </CardContent>
        </Card>
      );
    }

    if (isLoading || (isAnalyzing && !analysis)) {
      return (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      );
    }

    if (analysis) {
      if ('error' in analysis) return <Card><CardHeader><CardTitle>分析失敗</CardTitle></CardHeader><CardContent>無法載入估值分析。</CardContent></Card>;

      return (
        <Card>
          <CardHeader>
            <CardTitle>{stock} 估值分析</CardTitle>
            <CardDescription>
              AI 基於三種常用估值模型，對當前股價 ${analysis.currentPrice.toFixed(2)} 進行分析。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-4 text-lg">【估值模型分析】</h3>
              <div className="space-y-4">
                <ValuationCard 
                  title="DCF (現金流折現) 模型" 
                  value={`$${analysis.dcf.value.toFixed(2)}`} 
                  analysis={analysis.dcf.analysis} 
                />
                <ValuationCard 
                  title="P/E (本益比) 比率" 
                  value={analysis.pe.currentPE} 
                  analysis={analysis.pe.analysis} 
                />
                <ValuationCard 
                  title="PEG (本益成長比) 比率" 
                  value={analysis.peg.pegRatio} 
                  analysis={analysis.peg.analysis} 
                />
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-2 text-lg">【AI 綜合結論】</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{analysis.conclusion}</p>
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
          <CardTitle>AI 估值分析</CardTitle>
          <CardDescription>
            AI 將使用三種估值模型為您分析 {stock ? `${stock} 的` : '股票的'} 內在價值。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAnalysis}
            className="space-y-4"
          >
            <div className="flex w-full max-w-lg items-end space-x-2">
              <div className="flex-1 space-y-2">
                <Label htmlFor="current-price">目前股價 ($)</Label>
                <Input
                  id="current-price"
                  type="number"
                  placeholder="例如: 180.5"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  disabled={isLoading || isAnalyzing || !stock}
                  step="0.01"
                />
              </div>
              <Button type="submit" disabled={isLoading || isAnalyzing || !stock}>
                {isLoading || isAnalyzing ? <Loader2 className="animate-spin" /> : <Search />}
                開始估值
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
