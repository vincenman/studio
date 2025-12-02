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
  tableData: z.array(z.object({
    indicator: z.string().describe('The financial indicator name.'),
    fy2022: z.string().describe('Value for FY2022. Can be a number, percentage, or "N/A".'),
    fy2023: z.string().describe('Value for FY2023. Can be a number, percentage, or "N/A".'),
    fy2024: z.string().describe('Value for FY2024. Can be a number, percentage, or "N/A" if not yet available.'),
  })).describe('An array of financial data for the last 3 available years. All values should be strings.'),
  analysis: z.object({
    summary: z.string().describe('A brief summary of the overall financial performance.'),
    revenueTrend: z.string().describe('Analysis of the revenue trend.'),
    profitTrend: z.string().describe('Analysis of the net profit trend.'),
    marginTrend: z.string().describe('Analysis of the profit margin changes.'),
  }).describe('A structured analysis of the financial report.'),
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
      prompt: `請分析 ${input.stock} 過去3年 (2022, 2023, 2024) 的損益表，包括：
1. 營收趨勢（年增長率）
2. 凈利潤趨勢
3. 利潤率變化
4. 主要費用項目
如果 2024 年的完整年度財報尚未公布，請使用現有的季度數據或標示為 "N/A"。
請提供結構化的JSON數據，其中包含一個包含財務指標的數據表和對每個趨勢的分析。單位為百萬美元。`,
      output: {
        schema: FinancialReportAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
