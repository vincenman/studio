'use server';
/**
 * @fileOverview A stock analysis AI agent.
 *
 * - analyzeStock - A function that handles the stock analysis process.
 * - StockAnalysisInput - The input type for the analyzeStock function.
 * - StockAnalysisOutput - The return type for the analyzeStock function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StockAnalysisInputSchema = z.object({
  stock: z.string().describe('要分析的美國股票代號。'),
});
export type StockAnalysisInput = z.infer<typeof StockAnalysisInputSchema>;

const StockAnalysisOutputSchema = z.object({
  companyOverview: z.string().describe('公司概況'),
  mainBusiness: z.string().describe('主營業務'),
  competitiveAdvantage: z.string().describe('競爭優勢'),
  riskFactors: z.string().describe('風險因素'),
  investmentAdvice: z.string().describe('投資建議'),
  score: z.number().describe('根據綜合分析給出的投資潛力分數，範圍為 0 到 100。'),
});
export type StockAnalysisOutput = z.infer<typeof StockAnalysisOutputSchema>;

export async function analyzeStock(
  input: StockAnalysisInput
): Promise<StockAnalysisOutput> {
  return analyzeStockFlow(input);
}

const analyzeStockFlow = ai.defineFlow(
  {
    name: 'analyzeStockFlow',
    inputSchema: StockAnalysisInputSchema,
    outputSchema: StockAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `你是一位專門分析美國股市的專業分析師。請為我介紹 ${input.stock} 這支美國公司。
**重要：在生成分析之前，請先確認 ${input.stock} 這個代號對應的正確公司名稱。**

你的分析需要包括：
1.  **公司概況**：成立時間、主要業務等。
2.  **主營業務**：詳細說明公司的核心產品或服務。
3.  **競爭優勢**：分析其護城河、技術壁壘等。
4.  **風險因素**：指出潛在的內部或外部風險。
5.  **投資建議**：基於以上分析，給出綜合投資建議。

最後，請根據公司的業務前景、競爭力及風險等綜合因素，給出一個 0 到 100 的**投資潛力分數**。分數越高代表投資潛力越大。`,
      output: {
        schema: StockAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
