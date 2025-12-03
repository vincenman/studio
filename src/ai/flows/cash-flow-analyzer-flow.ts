'use server';
/**
 * @fileOverview An AI agent for analyzing cash flow statements.
 *
 * - analyzeCashFlow - A function that handles the cash flow statement analysis process.
 * - CashFlowAnalysisInput - The input type for the analyzeCashFlow function.
 * - CashFlowAnalysisOutput - The return type for the analyzeCashFlow function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CashFlowAnalysisInputSchema = z.object({
  stock: z.string().describe('要分析的美國股票代號。'),
});
export type CashFlowAnalysisInput = z.infer<
  typeof CashFlowAnalysisInputSchema
>;

const CashFlowAnalysisOutputSchema = z.object({
  tableData: z
    .array(
      z.object({
        indicator: z.string().describe('現金流量指標名稱。'),
        value: z.string().describe('指標的數值。可以是數字或 "N/A"。'),
      })
    )
    .describe('現金流量表數據陣列。所有值都應為字串。'),
  analysis: z.object({
    operatingCashFlow: z.string().describe('經營現金流分析。'),
    investingCashFlow: z.string().describe('投資現金流分析。'),
    financingCashFlow: z.string().describe('融資現金流分析。'),
    freeCashFlow: z.string().describe('自由現金流分析與總評。'),
  }),
  score: z.number().describe('根據綜合分析給出的財務健康分數，範圍為 0 到 100。'),
});
export type CashFlowAnalysisOutput = z.infer<
  typeof CashFlowAnalysisOutputSchema
>;

export async function analyzeCashFlow(
  input: CashFlowAnalysisInput
): Promise<CashFlowAnalysisOutput> {
  return cashFlowAnalysisFlow(input);
}

const cashFlowAnalysisFlow = ai.defineFlow(
  {
    name: 'cashFlowAnalysisFlow',
    inputSchema: CashFlowAnalysisInputSchema,
    outputSchema: CashFlowAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `你是一位專門分析美國股市的專業分析師。請分析 ${input.stock} 這支美國公司的現金流量表，包括：
1. 經營現金流（最重要）
2. 投資現金流
3. 融資現金流
4. 自由現金流
請解釋這些數字說明了什麼。
請提供結構化的JSON數據，其中包含一個包含現金流量指標的數據表、對每個項目的分析，並根據經營現金流的穩定性、自由現金流狀況等綜合因素，給出一個 0 到 100 的財務健康分數。`,
      output: {
        schema: CashFlowAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
