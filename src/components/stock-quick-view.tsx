import Image from "next/image";
import { Search } from "lucide-react";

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

export default function StockQuickView() {
  const companyLogo = PlaceHolderImages[0];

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
          <form className="flex w-full max-w-lg items-center space-x-2">
            <Input
              type="text"
              placeholder="例如：2330 或 台積電"
              className="flex-1"
            />
            <Button type="submit">
              <Search className="mr-2 h-4 w-4" /> 分析
            </Button>
          </form>
        </CardContent>
      </Card>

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
              提供最先進的製程技術，其客戶涵蓋全球各大無廠半導體公司。近期，公司在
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
    </div>
  );
}
