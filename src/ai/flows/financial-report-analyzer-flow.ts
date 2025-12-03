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
  stock: z.string().describe('要分析的美國股票代號。'),
});
export type FinancialReportAnalysisInput = z.infer<
  typeof FinancialReportAnalysisInputSchema
>;

const FinancialReportAnalysisOutputSchema = z.object({
  tableData: z
    .array(
      z.object({
        indicator: z.string().describe('財務指標名稱。'),
        fy2022: z
          .string()
          .describe('2022財年的數值。可以是數字、百分比或 "N/A"。'),
        fy2023: z
          .string()
          .describe('2023財年的數值。可以是數字、百分比或 "N/A"。'),
        fy2024: z
          .string()
          .describe('2024財年的數值。可以是數字、百分比或 "N/A"。'),
      })
    )
    .describe('過去3個可用年度的財務數據陣列。所有值都應為字串。'),
  analysis: z.object({
    summary: z.string().describe('整體財務表現的簡要總結。'),
    revenueTrend: z.string().describe('營收趨勢分析。'),
    profitTrend: z.string().describe('淨利潤趨勢分析。'),
    marginTrend: z.string().describe('利潤率變化分析。'),
  }),
  score: z.number().describe('根據綜合分析給出的財務健康分數，範圍为 0 到 100。'),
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
      prompt: `你是一位專門分析美國股市的專業分析師。請分析 ${input.stock} 這支美國公司過去3年 (2022, 2023, 2024) 的損益表，包括：
1. 營收趨勢（年增長率）
2. 淨利潤趨勢
3. 利潤率變化
4. 主要費用項目
如果 2024 年的完整年度財報尚未公布，請使用現有的季度數據或標示為 "N/A"。
請提供結構化的JSON數據，其中包含一個包含財務指標的數據表、對每个趨勢的分析，並根據營收趨勢、淨利潤趨勢和利潤率變化等綜合因素，給出一個 0 到 100 的財務健康分數。單位為百萬美元。`,
      output: {
        schema: FinancialReportAnalysisOutputSchema,
      },
    });
    return output!;
  }
);
