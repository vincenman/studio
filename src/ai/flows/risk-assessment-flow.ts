'use server';
/**
 * @fileOverview An AI agent for assessing investment risks of a stock.
 *
 * - assessRisk - A function that handles the stock risk assessment process.
 * - RiskAssessmentInput - The input type for the assessRisk function.
 * - RiskAssessmentOutput - The return type for the assessRisk function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RiskAssessmentInputSchema = z.object({
  stock: z.string().describe('要評估的美國股票代號。'),
});
export type RiskAssessmentInput = z.infer<typeof RiskAssessmentInputSchema>;

const RiskAssessmentOutputSchema = z.object({
  scores: z.object({
    marketRisk: z.number().describe('市場風險評分 (0-100)，分數越高風險越大。'),
    creditRisk: z.number().describe('信用風險評分 (0-100)，分數越高風險越大。'),
    liquidityRisk: z.number().describe('流動性風險評分 (0-100)，分數越高風險越大。'),
    overallRisk: z.number().describe('綜合風險評分 (0-100)，分數越高風險越大。'),
  }),
  analysis: z.object({
    marketRisk: z.string().describe('市場風險評分的原因分析。'),
    creditRisk: z.string().describe('信用風險評分的原因分析。'),
    liquidityRisk: z.string().describe('流動性風險評分的原因分析。'),
  }),
  riskManagementAdvice: z.string().describe('綜合的風險管理建議。'),
});
export type RiskAssessmentOutput = z.infer<typeof RiskAssessmentOutputSchema>;

export async function assessRisk(
  input: RiskAssessmentInput
): Promise<RiskAssessmentOutput> {
  return riskAssessmentFlow(input);
}

const riskAssessmentFlow = ai.defineFlow(
  {
    name: 'riskAssessmentFlow',
    inputSchema: RiskAssessmentInputSchema,
    outputSchema: RiskAssessmentOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      prompt: `你是一位專門分析美國股市的專業分析師。請評估 ${input.stock} 這支美國公司的投資風險，包括：
1. 市場風險評分（0-100）
2. 信用風險評分（0-100）
3. 流動性風險評分（0-100）
4. 綜合風險評分（0-100）
請解釋每個評分的原因，並給出風險管理建議。分數越高代表風險越大。

請以結構化的 JSON 格式提供結果。`,
      output: {
        schema: RiskAssessmentOutputSchema,
      },
    });
    return output!;
  }
);
