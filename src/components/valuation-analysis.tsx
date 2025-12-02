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
  const { stock, setAnalysisResult, analysisResults, isAnalyzing, setStockPrice, stockPrice } = useContext(StockContext);
  
  const [priceInput, setPriceInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  
  const analysis = analysisResults['valuation-analysis'] as ValuationAnalysisOutput | null;

  useEffect(() => {
    if (stockPrice) {
      setPriceInput(stockPrice.toString());
    }
  }, [stockPrice]);

  useEffect(() => {
    setHasAnalyzed(false);
    setPriceInput("");
  }, [stock]);

  const handleAnalysis = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const price = parseFloat(priceInput);
    if (!stock || !priceInput.trim() || isNaN(price) || price <= 0) {
      toast({
        variant: "destructive",
        title: "錯誤",
        description: "請輸入有效的股票代號和當前股價。請先至「AI 快速了解股票」分頁設定股票代號。",
      });
      return;
    }

    setIsLoading(true);
    setHasAnalyzed(true);
    setStockPrice(price);
    setAnalysisResult('valuation-analysis', null);

    try {
      const result = await analyzeValuation({ stock, price });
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
              請先至「AI 快速了解股票」分頁輸入股票代號並進行分析。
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
              輸入 {stock} 的目前股價後，點擊「開始估值」以查看結果。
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
              AI 基於三種常用估值模型，對當前股價 ${priceInput} 進行分析。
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
            輸入 {stock ? `${stock} 的` : '股票'} 當前股價，AI 將使用三種估值模型為您分析其內在價值。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAnalysis}
            className="flex flex-col sm:flex-row w-full max-w-xl items-start sm:items-center gap-2"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold text-muted-foreground">$</span>
              <Input
                type="number"
                placeholder="當前股價"
                className="w-32"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                disabled={isLoading || isAnalyzing || !stock}
                step="0.01"
              />
            </div>
            <Button type="submit" disabled={isLoading || isAnalyzing || !stock} className="w-full sm:w-auto">
              {isLoading || isAnalyzing ? <Loader2 className="animate-spin" /> : <Search />}
              開始估值
            </Button>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
