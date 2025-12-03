'use server';
/**
 * @fileOverview An AI agent for analyzing news sentiment for a given stock.
 *
 * - analyzeNewsSentiment - A function that handles the news sentiment analysis process.
 * - NewsSentimentAnalysisInput - The input type for the analyzeNewsSentiment function.
 * - NewsSentimentAnalysisOutput - The return type for the analyzeNewsSentiment function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NewsSentimentAnalysisInputSchema = z.object({
  stock: z.string().describe('要分析的美國股票代號。'),
});
export type NewsSentimentAnalysisInput = z.infer<
  typeof NewsSentimentAnalysisInputSchema
>;

const NewsSentimentAnalysisOutputSchema = z.object({
  sentimentProportions: z.object({
    positive: z.number().describe('正面新聞的百分比 (0-100)。'),
    neutral: z.number().describe('中立新聞的百分比 (0-100)。'),
    negative: z.number().describe('負面新聞的百分比 (0-100)。'),
  }),
  sentimentScore: z
    .number()
    .describe('根據整體新聞情緒給出的情緒評分，範圍為 0 到 10。'),
  topNews: z
    .array(
      z.object({
        title: z.string().describe('新聞標題。'),
        source: z.string().describe('新聞來源。'),
        summary: z.string().describe('新聞摘要。'),
        sentiment: z
          .enum(['Positive', 'Neutral', 'Negative'])
          .describe('該則新聞的情緒 (正面, 中立, 負面)。'),
      })
    )
    .describe('最重要的5條新聞列表。'),
  stockImpactPrediction: z.string().describe('對股價可能影響的預測。'),
});
export type NewsSentimentAnalysisOutput = z.infer<
  typeof NewsSentimentAnalysisOutputSchema
>;

export async function analyzeNewsSentiment(
  input: NewsSentimentAnalysisInput
): Promise<NewsSentimentAnalysisOutput> {
  return newsSentimentAnalysisFlow(input);
}

const newsSentimentAnalysisFlow = ai.defineFlow(
  {
    name: 'newsSentimentAnalysisFlow',
    inputSchema: NewsSentimentAnalysisInputSchema,
    outputSchema: NewsSentimentAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `你是一位專門分析美國股市的專業分析師。請分析過去一個月關於 ${input.stock} 這支美國公司的新聞情緒。
1. 統計正面、中立、負面新聞的比例
2. 給出0-10的情緒評分
3. 列出最重要的5條新闻
4. 預測這些新聞可能如何影響股價

請以結構化的 JSON 格式提供結果。`,
      output: {
        schema: NewsSentimentAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
