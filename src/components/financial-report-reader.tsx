import { Upload } from "lucide-react";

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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "./ui/skeleton";

export default function FinancialReportReader() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI 幫你讀財報</CardTitle>
          <CardDescription>
            上傳財報文件 (PDF) 或貼上財報內文，AI
            將為您分析財務狀況、風險與亮點。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid w-full max-w-lg items-center gap-1.5">
            <Label htmlFor="report-file">上傳財報文件</Label>
            <div className="flex items-center space-x-2">
              <Input id="report-file" type="file" className="flex-1 cursor-pointer" />
              <Button>
                <Upload className="mr-2 h-4 w-4" /> 上傳
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                或
              </span>
            </div>
          </div>
          <div className="grid w-full gap-1.5">
            <Label htmlFor="report-text">貼上財報內文</Label>
            <Textarea placeholder="在此貼上財報文字..." id="report-text" rows={10} />
          </div>
        </CardContent>
        <CardFooter>
          <Button>開始分析</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>分析結果</CardTitle>
          <CardDescription>AI 正在為您分析財報...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-5/6" />
        </CardContent>
      </Card>
    </div>
  );
}
