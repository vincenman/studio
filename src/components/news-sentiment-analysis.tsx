import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const newsItems = [
  {
    title: "台積電宣布在美擴大投資，市場反應熱烈",
    source: "經濟日報",
    date: "2024-07-26",
    sentiment: "Positive",
    summary:
      "台積電今日宣布將擴大其在亞利桑那州的投資，預計將創造數千個就業機會，此舉受到市場普遍看好，股價應聲上漲。",
  },
  {
    title: "供應鏈瓶頸恐影響下半年晶片產能",
    source: "工商時報",
    date: "2024-07-25",
    sentiment: "Negative",
    summary:
      "分析師指出，全球物流與原料供應鏈的持續緊張，可能對下半年半導體產業的產能構成挑戰，投資者應保持謹慎。",
  },
  {
    title: "AI 應用帶動晶片需求，法人持續看好",
    source: "科技新報",
    date: "2024-07-24",
    sentiment: "Positive",
    summary:
      "隨著生成式 AI 應用的普及，對高性能運算晶片的需求持續增長，多家法人機構上調了對主要晶片設計與製造商的評級。",
  },
  {
    title: "全球智慧型手機市場復甦緩慢",
    source: "路透社",
    date: "2024-07-23",
    sentiment: "Neutral",
    summary:
      "最新市場報告顯示，全球智慧型手機市場的復甦速度低於預期，這可能對相關零組件供應商的營收產生影響。",
  },
];

type Sentiment = "Positive" | "Negative" | "Neutral";

export default function NewsSentimentAnalysis() {
  const getBadgeVariant = (sentiment: Sentiment) => {
    switch (sentiment) {
      case "Positive":
        return "default";
      case "Negative":
        return "destructive";
      case "Neutral":
        return "secondary";
    }
  };

  const getSentimentText = (sentiment: Sentiment) => {
    switch (sentiment) {
        case "Positive":
          return "正面";
        case "Negative":
          return "負面";
        case "Neutral":
          return "中性";
      }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI 新聞情緒分析</CardTitle>
          <CardDescription>
            輸入股票代號或關鍵字，AI 將分析相關新聞，並判斷市場情緒。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex w-full max-w-lg items-center space-x-2">
            <Input
              type="text"
              placeholder="例如：半導體 或 2330"
              className="flex-1"
            />
            <Button type="submit">
              <Search className="mr-2 h-4 w-4" /> 分析新聞
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {newsItems.map((item, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <CardTitle className="text-lg leading-snug">{item.title}</CardTitle>
                  <CardDescription className="pt-1">
                    {item.source} - {item.date}
                  </CardDescription>
                </div>
                <Badge variant={getBadgeVariant(item.sentiment as Sentiment)}>
                  {getSentimentText(item.sentiment as Sentiment)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{item.summary}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
