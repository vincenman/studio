"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  analyzeTechnicalIndicators,
  type TechnicalAnalysisOutput,
} from "@/ai/flows/technical-analysis-flow";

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Separator } from "./ui/separator";
import { Progress } from "./ui/progress";

export default function TechnicalAnalysis() {
  const { toast } = useToast();
  const [stockInput, setStockInput] = useState("");
  const [analysis, setAnalysis] = useState<TechnicalAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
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

    setIsLoading(true);
    setHasAnalyzed(true);
    setAnalysis(null);

    try {
      const result = await analyzeTechnicalIndicators({ stock: stockInput });
      setAnalysis(result);
    } catch (error) {
      console.error("Error analyzing technical indicators:", error);
      toast({
        variant: "destructive",
        title: "分析失敗",
        description: "無法取得分析結果，請稍後再試。",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const getScoreColor = (score: number) => {
    if (score >= 70) return "bg-green-500";
    if (score >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  const renderAnalysisResult = () => {
    if (!hasAnalyzed) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>分析結果</CardTitle>
            <CardDescription>
              輸入股票代號或公司名稱後，點擊「開始分析」以查看結果。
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
            <Skeleton className="h-8 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      );
    }

    if (analysis) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>{stockInput} 技術指標分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">【AI 技術面分數】</h3>
              <p className="text-xs text-muted-foreground mb-2">此分數由 AI 根據RSI、MACD及移動平均線等綜合技術指標生成。</p>
              <div className="flex items-center gap-4">
                <Progress value={analysis.score} className="w-full h-4" indicatorClassName={getScoreColor(analysis.score)} />
                <span className="text-2xl font-bold">{analysis.score}</span>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h3 className="font-semibold mb-2 text-lg">指標數據</h3>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-bold">指標</TableHead>
                      <TableHead className="font-bold">數值</TableHead>
                      <TableHead className="font-bold">訊號</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analysis.tableData.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{row.indicator}</TableCell>
                        <TableCell>{row.value}</TableCell>
                        <TableCell>{row.signal}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-4 text-lg">綜合分析</h3>
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">RSI (相對強弱指數)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {analysis.analysis.rsi}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">MACD (平滑異同移動平均線)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {analysis.analysis.macd}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">MA (移動平均線)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {analysis.analysis.ma}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

             <Separator />

            <div>
              <h3 className="font-semibold mb-2 text-lg">【AI 買賣建議】</h3>
              <p className="text-muted-foreground">{analysis.suggestion}</p>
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
          <CardTitle>AI 技術指標分析</CardTitle>
          <CardDescription>
            輸入股票代號，AI 將為您分析常用技術指標，並提供買賣建議。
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
              {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
              開始分析
            </Button>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
