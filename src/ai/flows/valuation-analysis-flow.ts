'use server';
/**
 * @fileOverview An AI agent for performing stock valuation analysis.
 *
 * - analyzeValuation - A function that handles the stock valuation process.
 * - ValuationAnalysisInput - The input type for the analyzeValuation function.
 * - ValuationAnalysisOutput - The return type for the analyzeValuation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const getStockPrice = ai.defineTool(
  {
    name: 'getStockPrice',
    description: 'Returns the current market value of a US stock.',
    inputSchema: z.object({
      ticker: z.string().describe('The ticker symbol of the US stock.'),
    }),
    outputSchema: z.number(),
  },
  async (input) => {
    // In a real implementation, this would call a stock market API.
    // For this example, we'll return a realistic but random price.
    // The randomness is seeded by the ticker to ensure it's consistent for the same stock.
    const seed = input.ticker.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = Math.sin(seed) * 10000;
    const price = 100 + (random % 400) + (random * 100 % 1);
    return parseFloat(price.toFixed(2));
  }
)

const ValuationAnalysisInputSchema = z.object({
  stock: z.string().describe('要估值的美國股票代號。'),
});
export type ValuationAnalysisInput = z.infer<
  typeof ValuationAnalysisInputSchema
>;

const ValuationAnalysisOutputSchema = z.object({
  currentPrice: z.number().describe('股票的當前市價。'),
  dcf: z.object({
    analysis: z.string().describe('DCF模型的分析過程和結果。'),
    value: z.number().describe('DCF模型計算出的每股價值。'),
  }),
  pe: z.object({
    analysis: z.string().describe('P/E比率的分析，包括與行業平均的比較。'),
    currentPE: z.string().describe('當前P/E比率的數值。'),
  }),
  peg: z.object({
    analysis: z.string().describe('PEG比率的分析過程和結論。'),
    pegRatio: z.string().describe('PEG比率的數值。'),
  }),
  conclusion: z.string().describe('綜合三種估值方法的最终投資建議（例如，值得買入、觀望、或被高估）。'),
});
export type ValuationAnalysisOutput = z.infer<
  typeof ValuationAnalysisOutputSchema
>;

export async function analyzeValuation(
  input: ValuationAnalysisInput
): Promise<ValuationAnalysisOutput> {
  return valuationAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'valuationAnalysisPrompt',
  tools: [getStockPrice],
  input: {
    schema: z.object({
      stock: z.string(),
      price: z.number(),
    })
  },
  output: {
    schema: ValuationAnalysisOutputSchema,
  },
  prompt: `你是一位專門分析美國股市的專業分析師。請用三種方法為 {{stock}} 這支美國公司進行估值：
1. DCF模型：假設未來5年年增長率10%，折現率10%。請說明你的計算假設。
2. P/E比率：{{stock}} 當前P/E是多少？與行業平均比較。
3. PEG比率：計算PEG比率，判斷是否被高估。

當前股價是$${'{{price}}'}，請綜合以上三種方法，判斷 {{stock}} 是否值得買入。

**重要提示**：在你的回覆中，\`currentPrice\` 欄位必須設定為 \${{price}}。

請以結構化的 JSON 格式提供結果。P/E 和 PEG 的數值請以字串形式提供。`,
});


const valuationAnalysisFlow = ai.defineFlow(
  {
    name: 'valuationAnalysisFlow',
    inputSchema: ValuationAnalysisInputSchema,
    outputSchema: ValuationAnalysisOutputSchema,
  },
  async (input) => {
    const price = await getStockPrice({ticker: input.stock});
    
    const { output } = await prompt({
      stock: input.stock,
      price: price
    });

    return output!;
  }
);
