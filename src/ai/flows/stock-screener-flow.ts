'use server';
/**
 * @fileOverview An AI agent for screening stocks based on user criteria.
 *
 * - screenStocks - A function that handles the stock screening process.
 * - StockScreenerInput - The input type for the screenStocks function.
 * - StockScreenerOutput - The return type for the screenStocks function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StockScreenerInputSchema = z.object({
  prompt: z.string().describe('用戶定義的美國股票篩選條件。'),
});
export type StockScreenerInput = z.infer<typeof StockScreenerInputSchema>;

const StockScreenerOutputSchema = z.object({
  stocks: z
    .array(
      z.object({
        name: z.string().describe('公司名稱。'),
        symbol: z.string().describe('股票代號。'),
        reason: z
          .string()
          .describe('AI 分析為何該股票符合條件且是好的投資選擇。'),
        score: z
          .number()
          .describe(
            'AI對該股票的綜合潛力評分 (0-100)，分數越高潛力越大。'
          ),
      })
    )
    .describe('符合條件的美國股票列表。'),
});
export type StockScreenerOutput = z.infer<typeof StockScreenerOutputSchema>;

export async function screenStocks(
  input: StockScreenerInput
): Promise<StockScreenerOutput> {
  return stockScreenerFlow(input);
}

const stockScreenerFlow = ai.defineFlow(
  {
    name: 'stockScreenerFlow',
    inputSchema: StockScreenerInputSchema,
    outputSchema: StockScreenerOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `請擔任專業的美國股票分析師。根據以下條件，從你的知識庫中篩選出最符合的美國股票，並以結構化的 JSON 格式回傳結果。

使用者條件：
---
${input.prompt}
---

重要提示：
- 在提供分析前，請務必確認股票代號與公司名稱的正確性。
- 請嚴格按照使用者提供的條件進行篩選。
- 對於每支股票，請提供簡潔有力的理由，說明它為何符合標準，以及為什麼它可能是一個好的投資選擇。
- 對於每支股票，請基於其基本面、成長潛力、技術面等綜合因素，給出一個 0 到 100 的綜合潛力評分（score）。
- 如果找不到完全符合的股票，請放寬一些次要標準，並在理由中說明。
- 由於你無法訪問即時數據，所有數據（如股價、市值）應為你知識庫中的最新近似值。`,
      output: {
        schema: StockScreenerOutputSchema,
      },
    });
    return output!;
  }
);
