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
  stock: z.string().describe('要分析的股票名稱或代號。'),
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
      prompt: `請用專業分析師的角度，用3分鐘為我介紹 ${input.stock} 公司，
包括成立時間、主營業務、核心競爭力和未來前景。
另外，請根據綜合分析給出一個 0 到 100 的投資潛力分數。
請用以下格式回答：
【公司概況】
【主營業務】
【競爭優勢】
【風險因素】
【投資建議】`,
      output: {
        schema: StockAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
