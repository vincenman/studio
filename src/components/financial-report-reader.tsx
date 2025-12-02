
"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import ReactMarkdown from "react-markdown";

import {
  analyzeFinancialReport,
  type FinancialReportAnalysisOutput,
} from "@/ai/flows/financial-report-analyzer-flow";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

export default function FinancialReportReader() {
  const { toast } = useToast();
  const [stockInput, setStockInput] = useState("");
  const [analysis, setAnalysis] = useState<FinancialReportAnalysisOutput | null>(
    null
  );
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
      const result = await analyzeFinancialReport({ stock: stockInput });
      setAnalysis(result);
    } catch (error) {
      console.error("Error analyzing financial report:", error);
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
            <Skeleton className="h-4 w-3/4" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </CardContent>
        </Card>
      );
    }

    if (analysis) {
      const tableComponents = {
        table: ({...props}) => <Table {...props} />,
        thead: ({...props}) => <TableHeader {...props} />,
        tbody: ({...props}) => <TableBody {...props} />,
        tr: ({...props}) => <TableRow {...props} />,
        th: ({...props}) => <TableHead {...props} />,
        td: ({...props}) => <TableCell {...props} />,
      }

      return (
        <Card>
          <CardHeader>
            <CardTitle>{stockInput} 損益表分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2 text-lg">數據表格</h3>
              <div className="prose prose-sm max-w-none text-muted-foreground border rounded-lg">
                <ReactMarkdown components={tableComponents}>{analysis.dataTable}</ReactMarkdown>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-lg">綜合評價</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {analysis.analysis}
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
          <CardTitle>AI 幫你讀財報</CardTitle>
          <CardDescription>
            輸入股票代號或公司名稱，AI 將為您分析過去三年的損益表。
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
              開始分析
            </Button>
          </form>
        </CardContent>
      </Card>

      {renderAnalysisResult()}
    </div>
  );
}
