'use server';
/**
 * @fileOverview An AI agent for analyzing stock technical indicators.
 *
 * - analyzeTechnicalIndicators - A function that handles the technical indicator analysis process.
 * - TechnicalAnalysisInput - The input type for the analyzeTechnicalIndicators function.
 * - TechnicalAnalysisOutput - The return type for the analyzeTechnicalIndicators function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TechnicalAnalysisInputSchema = z.object({
  stock: z.string().describe('要分析的美國股票代號。'),
});
export type TechnicalAnalysisInput = z.infer<
  typeof TechnicalAnalysisInputSchema
>;

const TechnicalAnalysisOutputSchema = z.object({
  tableData: z
    .array(
      z.object({
        indicator: z.string().describe('技術指標名稱。'),
        value: z.string().describe('指標的數值。'),
        signal: z.string().describe('指標發出的訊號。'),
      })
    )
    .describe('技術指標數據陣列。'),
  analysis: z.object({
    rsi: z.string().describe('RSI 指標分析。'),
    macd: z.string().describe('MACD 指標分析。'),
    ma: z.string().describe('移動平均線趨勢分析。'),
  }),
  suggestion: z.string().describe('綜合三個指標給出的買賣建議。'),
  score: z.number().describe('根據綜合分析給出的技術面分數，範圍為 0 到 100。'),
});
export type TechnicalAnalysisOutput = z.infer<
  typeof TechnicalAnalysisOutputSchema
>;

export async function analyzeTechnicalIndicators(
  input: TechnicalAnalysisInput
): Promise<TechnicalAnalysisOutput> {
  return technicalAnalysisFlow(input);
}

const technicalAnalysisFlow = ai.defineFlow(
  {
    name: 'technicalAnalysisFlow',
    inputSchema: TechnicalAnalysisInputSchema,
    outputSchema: TechnicalAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `你是一位專門分析美國股市的專業分析師。請分析 ${input.stock} 這支美國公司股票的技術指標：
1. 計算過去30天的RSI，判斷是否超買或超賣
2. 分析MACD，是否出現黃金交叉或死亡交叉
3. 計算5日、20日、50日MA，判斷趨勢
4. 綜合三個指標，給出買賣建議

請用結構化的 JSON 格式，其中 tableData 的 value 欄位只需要數值， signal 欄位為訊號(例如: 超買, 黃金交叉, 多頭排列)。
**重要提示**: 由於你無法訪問即時數據，指標數值應為基於你知識庫中的最新數據得出的近似值或典型值。

最後，請根據綜合技術指標，給出一個 0 到 100 的**技術面分數**。分數越高代表技術面越強勢。`,
      output: {
        schema: TechnicalAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
