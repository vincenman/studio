
"use client";

import { useState, useContext, useEffect } from "react";
import { Loader2, Search } from "lucide-react";
import {
  analyzeFinancialReport,
  type FinancialReportAnalysisOutput,
} from "@/ai/flows/financial-report-analyzer-flow";
import {
  analyzeBalanceSheet,
  type BalanceSheetAnalysisOutput,
} from "@/ai/flows/balance-sheet-analyzer-flow";
import {
  analyzeCashFlow,
  type CashFlowAnalysisOutput,
} from "@/ai/flows/cash-flow-analyzer-flow";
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
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Progress } from "./ui/progress";

type AnalysisType = "income-statement" | "balance-sheet" | "cash-flow";

export default function FinancialReportReader() {
  const { toast } = useToast();
  const { stock, setAnalysisResult, analysisResults, isAnalyzing } = useContext(StockContext);

  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [analysisType, setAnalysisType] = useState<AnalysisType>("income-statement");
  const [submittedAnalysisType, setSubmittedAnalysisType] = useState<AnalysisType | null>(null);

  const incomeStatementAnalysis = analysisResults['financial-report'] as FinancialReportAnalysisOutput | null;
  const balanceSheetAnalysis = analysisResults['balance-sheet'] as BalanceSheetAnalysisOutput | null;
  const cashFlowAnalysis = analysisResults['cash-flow'] as CashFlowAnalysisOutput | null;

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
    setSubmittedAnalysisType(analysisType);

    try {
      if (analysisType === 'income-statement' && !incomeStatementAnalysis) {
        const result = await analyzeFinancialReport({ stock });
        setAnalysisResult('financial-report', result);
      } else if (analysisType === 'balance-sheet' && !balanceSheetAnalysis) {
        const result = await analyzeBalanceSheet({ stock });
        setAnalysisResult('balance-sheet', result);
      } else if (analysisType === 'cash-flow' && !cashFlowAnalysis){
        const result = await analyzeCashFlow({ stock });
        setAnalysisResult('cash-flow', result);
      }
    } catch (error) {
      console.error("Error analyzing financial report:", error);
      const errorKey = analysisType === 'income-statement' ? 'financial-report' : analysisType;
      setAnalysisResult(errorKey, { error: '分析失敗' });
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
    if (stock && hasAnalyzed) {
      handleAnalysis();
    }
  }, [analysisType, stock, hasAnalyzed]);
  
  useEffect(() => {
    setHasAnalyzed(false);
    setSubmittedAnalysisType(null);
  }, [stock]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  const renderIncomeStatementAnalysis = () => {
    if (!incomeStatementAnalysis) return null;
    if ('error' in incomeStatementAnalysis) return <Card><CardHeader><CardTitle>分析失敗</CardTitle></CardHeader><CardContent>無法載入損益表分析。</CardContent></Card>;

    return (
      <Card>
        <CardHeader>
          <CardTitle>{stock} 損益表分析</CardTitle>
          <CardDescription>
            {incomeStatementAnalysis.analysis.summary}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">【AI 財務健康分數】</h3>
            <p className="text-xs text-muted-foreground mb-2">此分數由 AI 根據營收、利潤及利潤率等趨勢綜合生成。</p>
            <div className="flex items-center gap-4">
              <Progress value={incomeStatementAnalysis.score} className="w-full h-4" indicatorClassName={getScoreColor(incomeStatementAnalysis.score)} />
              <span className="text-2xl font-bold">{incomeStatementAnalysis.score}</span>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-2 text-lg">數據表格 (單位: 百萬美元)</h3>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">指標</TableHead>
                    <TableHead className="text-right font-bold">2022財年</TableHead>
                    <TableHead className="text-right font-bold">2023財年</TableHead>
                    <TableHead className="text-right font-bold">2024財年</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomeStatementAnalysis.tableData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.indicator}</TableCell>
                      <TableCell className="text-right">{row.fy2022}</TableCell>
                      <TableCell className="text-right">{row.fy2023}</TableCell>
                      <TableCell className="text-right">{row.fy2024}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-4 text-lg">綜合評價</h3>
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">營收趨勢</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {incomeStatementAnalysis.analysis.revenueTrend}
                  </p>
                </CardContent>
              </Card>
               <Card>
                <CardHeader>
                  <CardTitle className="text-base">淨利潤趨勢</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {incomeStatementAnalysis.analysis.profitTrend}
                  </p>
                </CardContent>
              </Card>
               <Card>
                <CardHeader>
                  <CardTitle className="text-base">利潤率變化</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {incomeStatementAnalysis.analysis.marginTrend}
                  </p>
                </CardContent>
              </Card>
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
  };

  const renderBalanceSheetAnalysis = () => {
    if (!balanceSheetAnalysis) return null;
    if ('error' in balanceSheetAnalysis) return <Card><CardHeader><CardTitle>分析失敗</CardTitle></CardHeader><CardContent>無法載入資產負債表分析。</CardContent></Card>;

    return (
      <Card>
        <CardHeader>
          <CardTitle>{stock} 資產負債表分析</CardTitle>
          <CardDescription>
            {balanceSheetAnalysis.analysis.financialHealth}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">【AI 財務健康分數】</h3>
            <p className="text-xs text-muted-foreground mb-2">此分數由 AI 根據資產與負債結構、償債能力等綜合因素生成。</p>
            <div className="flex items-center gap-4">
              <Progress value={balanceSheetAnalysis.score} className="w-full h-4" indicatorClassName={getScoreColor(balanceSheetAnalysis.score)} />
              <span className="text-2xl font-bold">{balanceSheetAnalysis.score}</span>
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold mb-2 text-lg">數據表格</h3>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">指標</TableHead>
                    <TableHead className="text-right font-bold">數值</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {balanceSheetAnalysis.tableData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.indicator}</TableCell>
                      <TableCell className="text-right">{row.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold mb-4 text-lg">綜合評價</h3>
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">資產構成</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {balanceSheetAnalysis.analysis.assetComposition}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">負債構成</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {balanceSheetAnalysis.analysis.liabilityComposition}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">股東權益</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {balanceSheetAnalysis.analysis.shareholdersEquity}
                  </p>
                </CardContent>
              </Card>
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

  const renderCashFlowAnalysis = () => {
    if (!cashFlowAnalysis) return null;
    if ('error' in cashFlowAnalysis) return <Card><CardHeader><CardTitle>分析失敗</CardTitle></CardHeader><CardContent>無法載入現金流量表分析。</CardContent></Card>;

    return (
      <Card>
        <CardHeader>
          <CardTitle>{stock} 現金流量表分析</CardTitle>
          <CardDescription>
            {cashFlowAnalysis.analysis.freeCashFlow}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">【AI 財務健康分數】</h3>
             <p className="text-xs text-muted-foreground mb-2">此分數由 AI 根據經營現金流的穩定性、自由現金流狀況等綜合因素生成。</p>
            <div className="flex items-center gap-4">
              <Progress value={cashFlowAnalysis.score} className="w-full h-4" indicatorClassName={getScoreColor(cashFlowAnalysis.score)} />
              <span className="text-2xl font-bold">{cashFlowAnalysis.score}</span>
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold mb-2 text-lg">數據表格</h3>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">指標</TableHead>
                    <TableHead className="text-right font-bold">數值</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cashFlowAnalysis.tableData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.indicator}</TableCell>
                      <TableCell className="text-right">{row.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold mb-4 text-lg">綜合評價</h3>
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">經營現金流</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {cashFlowAnalysis.analysis.operatingCashFlow}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">投資現金流</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {cashFlowAnalysis.analysis.investingCashFlow}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">融資現金流</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {cashFlowAnalysis.analysis.financingCashFlow}
                  </p>
                </CardContent>
              </Card>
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

  const renderAnalysisResult = () => {
    if (!stock) {
       return (
        <Card>
          <CardHeader>
            <CardTitle>AI 幫你讀財報</CardTitle>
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
              選擇分析類型並點擊「開始分析」以查看 {stock} 的財報。
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-muted-foreground">
            尚無分析結果
          </CardContent>
        </Card>
      );
    }

    if (isLoading || (isAnalyzing && !incomeStatementAnalysis && !balanceSheetAnalysis && !cashFlowAnalysis)) {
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

    if (submittedAnalysisType === 'income-statement') {
      return renderIncomeStatementAnalysis();
    }
    if (submittedAnalysisType === 'balance-sheet') {
      return renderBalanceSheetAnalysis();
    }
    if (submittedAnalysisType === 'cash-flow') {
      return renderCashFlowAnalysis();
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI 幫你讀財報</CardTitle>
          <CardDescription>
            AI 將為您分析 {stock ? `${stock} 的` : ''} 財報。請選擇要分析的報表類型。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalysis} className="space-y-4">
            <RadioGroup
              defaultValue="income-statement"
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
              value={analysisType}
              onValueChange={(value: string) => setAnalysisType(value as AnalysisType)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="income-statement" id="income-statement" />
                <Label htmlFor="income-statement">損益表分析</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="balance-sheet" id="balance-sheet" />
                <Label htmlFor="balance-sheet">資產負債表分析</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="cash-flow" id="cash-flow" />
                <Label htmlFor="cash-flow">現金流量表分析</Label>
              </div>
            </RadioGroup>
             <Button type="submit" disabled={isLoading || isAnalyzing || !stock}>
                {isLoading || isAnalyzing ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Search />
                )}
                開始分析
              </Button>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
