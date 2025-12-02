'use server';
/**
 * @fileOverview An AI agent for analyzing financial reports.
 *
 * - analyzeFinancialReport - A function that handles the financial report analysis process.
 * - FinancialReportAnalysisInput - The input type for the analyzeFinancialReport function.
 * - FinancialReportAnalysisOutput - The return type for the analyzeFinancialReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FinancialReportAnalysisInputSchema = z.object({
  stock: z.string().describe('The stock name or ticker to analyze.'),
});
export type FinancialReportAnalysisInput = z.infer<
  typeof FinancialReportAnalysisInputSchema
>;

const FinancialReportAnalysisOutputSchema = z.object({
  analysis: z
    .string()
    .describe(
      'A summary and evaluation of the financial report analysis, including revenue trends, net profit trends, margin changes, and major expense items.'
    ),
  dataTable: z
    .string()
    .describe('A markdown table presenting the data for the last 3 years.'),
});
export type FinancialReportAnalysisOutput = z.infer<
  typeof FinancialReportAnalysisOutputSchema
>;

export async function analyzeFinancialReport(
  input: FinancialReportAnalysisInput
): Promise<FinancialReportAnalysisOutput> {
  return financialReportAnalysisFlow(input);
}

const financialReportAnalysisFlow = ai.defineFlow(
  {
    name: 'financialReportAnalysisFlow',
    inputSchema: FinancialReportAnalysisInputSchema,
    outputSchema: FinancialReportAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `請分析 ${input.stock} 過去3年的損益表，包括：
1. 營收趨勢（年增長率）
2. 凈利潤趨勢
3. 利潤率變化
4. 主要費用項目
請用表格形式呈現數據，並給出評價。`,
      output: {
        schema: FinancialReportAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
