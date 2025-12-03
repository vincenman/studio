'use server';
/**
 * @fileOverview An AI agent for analyzing balance sheets.
 *
 * - analyzeBalanceSheet - A function that handles the balance sheet analysis process.
 * - BalanceSheetAnalysisInput - The input type for the analyzeBalanceSheet function.
 * - BalanceSheetAnalysisOutput - The return type for the analyzeBalanceSheet function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BalanceSheetAnalysisInputSchema = z.object({
  stock: z.string().describe('要分析的美國股票代號。'),
});
export type BalanceSheetAnalysisInput = z.infer<
  typeof BalanceSheetAnalysisInputSchema
>;

const BalanceSheetAnalysisOutputSchema = z.object({
  tableData: z
    .array(
      z.object({
        indicator: z.string().describe('財務指標名稱。'),
        value: z.string().describe('指標的數值。可以是數字、百分比或 "N/A"。'),
      })
    )
    .describe('資產負債表數據陣列。所有值都應為字串。'),
  analysis: z.object({
    assetComposition: z.string().describe('資產構成分析。'),
    liabilityComposition: z.string().describe('負債構成分析。'),
    shareholdersEquity: z.string().describe('股東權益分析。'),
    financialHealth: z.string().describe('公司整體財務健康狀況評價。'),
  }),
  score: z.number().describe('根據綜合分析給出的財務健康分數，範圍為 0 到 100。'),
});
export type BalanceSheetAnalysisOutput = z.infer<
  typeof BalanceSheetAnalysisOutputSchema
>;

export async function analyzeBalanceSheet(
  input: BalanceSheetAnalysisInput
): Promise<BalanceSheetAnalysisOutput> {
  return balanceSheetAnalysisFlow(input);
}

const balanceSheetAnalysisFlow = ai.defineFlow(
  {
    name: 'balanceSheetAnalysisFlow',
    inputSchema: BalanceSheetAnalysisInputSchema,
    outputSchema: BalanceSheetAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `你是一位專門分析美國股市的專業分析師。請分析 ${input.stock} 這支美國公司的資產負債表，包括：
1. 資產構成（流動資產、固定資產）
2. 負債構成（流動負債、長期負債）
3. 股東權益
4. 資產負債率和流動比率
請評價公司的財務健康狀況。
請提供結構化的JSON數據，其中包含一個包含財務指標的數據表、對每个項目的分析，並根據資產與負債結構、償債能力（如流動比率）等綜合因素，給出一個 0 到 100 的財務健康分數。`,
      output: {
        schema: BalanceSheetAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
