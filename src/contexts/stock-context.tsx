"use client";

import React, { createContext, useState, ReactNode, useEffect, useContext } from 'react';
import { type StockAnalysisOutput } from '@/ai/flows/stock-analyzer-flow';
import { type FinancialReportAnalysisOutput } from '@/ai/flows/financial-report-analyzer-flow';
import { type BalanceSheetAnalysisOutput } from '@/ai/flows/balance-sheet-analyzer-flow';
import { type CashFlowAnalysisOutput } from '@/ai/flows/cash-flow-analyzer-flow';
import { type NewsSentimentAnalysisOutput } from '@/ai/flows/news-sentiment-analyzer-flow';
import { type TechnicalAnalysisOutput } from '@/ai/flows/technical-analysis-flow';
import { type StockScreenerOutput } from '@/ai/flows/stock-screener-flow';
import { type RiskAssessmentOutput } from '@/ai/flows/risk-assessment-flow';
import { type ValuationAnalysisOutput } from '@/ai/flows/valuation-analysis-flow';

import { analyzeFinancialReport } from '@/ai/flows/financial-report-analyzer-flow';
import { analyzeBalanceSheet } from '@/ai/flows/balance-sheet-analyzer-flow';
import { analyzeCashFlow } from '@/ai/flows/cash-flow-analyzer-flow';
import { analyzeNewsSentiment } from '@/ai/flows/news-sentiment-analyzer-flow';
import { analyzeTechnicalIndicators } from '@/ai/flows/technical-analysis-flow';
import { assessRisk } from '@/ai/flows/risk-assessment-flow';
import { analyzeValuation } from '@/ai/flows/valuation-analysis-flow';
import { useFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

type AnalysisResult = StockAnalysisOutput | FinancialReportAnalysisOutput | BalanceSheetAnalysisOutput | CashFlowAnalysisOutput | NewsSentimentAnalysisOutput | TechnicalAnalysisOutput | StockScreenerOutput | RiskAssessmentOutput | ValuationAnalysisOutput | { error: string } | null;

type AnalysisType =
  | 'quick-view'
  | 'financial-report'
  | 'balance-sheet'
  | 'cash-flow'
  | 'news-sentiment'
  | 'technical-analysis'
  | 'stock-screener'
  | 'risk-assessment'
  | 'valuation-analysis';

interface StockContextType {
  stock: string | null;
  setStock: (stock: string | null) => void;
  stockPrice: number | null;
  setStockPrice: (price: number | null) => void;
  analysisResults: Record<string, AnalysisResult>;
  setAnalysisResult: (type: string, result: AnalysisResult) => void;
  quickViewResult: StockAnalysisOutput | { error: string } | null;
  setQuickViewResult: (result: StockAnalysisOutput | { error: string } | null) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
}

export const StockContext = createContext<StockContextType>({
  stock: null,
  setStock: () => {},
  stockPrice: null,
  setStockPrice: () => {},
  analysisResults: {},
  setAnalysisResult: () => {},
  quickViewResult: null,
  setQuickViewResult: () => {},
  isAnalyzing: false,
  setIsAnalyzing: () => {},
});

export const StockProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stock, setStock] = useState<string | null>(null);
  const [stockPrice, setStockPrice] = useState<number | null>(null);
  const [analysisResults, setAnalysisResults] = useState<Record<string, AnalysisResult>>({});
  const [quickViewResult, setQuickViewResult] = useState<StockAnalysisOutput | { error: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { auth, user, isUserLoading } = useFirebase();

  useEffect(() => {
    // If auth is ready, user is not logged in and not loading, sign in anonymously
    if (auth && !user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user, isUserLoading]);


  useEffect(() => {
    if (stock && isAnalyzing) {
      const runAllAnalyses = async () => {
        const analyses: { key: AnalysisType; fn: (args: any) => Promise<any> }[] = [
          { key: 'financial-report', fn: analyzeFinancialReport },
          { key: 'balance-sheet', fn: analyzeBalanceSheet },
          { key: 'cash-flow', fn: analyzeCashFlow },
          { key: 'news-sentiment', fn: analyzeNewsSentiment },
          { key: 'technical-analysis', fn: analyzeTechnicalIndicators },
          { key: 'risk-assessment', fn: assessRisk },
        ];

        if (stockPrice) {
            analyses.push({ key: 'valuation-analysis', fn: (args) => analyzeValuation({...args, price: stockPrice}) });
        }

        const promises = analyses.map(async ({ key, fn }) => {
          try {
            const result = await fn({ stock });
            setAnalysisResults(prev => ({ ...prev, [key]: result }));
          } catch (e) {
            console.error(`Error analyzing ${key} for ${stock}:`, e);
            setAnalysisResults(prev => ({ ...prev, [key]: { error: '分析失敗' } }));
          }
        });

        await Promise.all(promises);
        setIsAnalyzing(false);
      };

      runAllAnalyses();
    }
  }, [stock, isAnalyzing, stockPrice]);
  
  useEffect(() => {
    // Reset price when stock changes
    setStockPrice(null);
  }, [stock]);

  const setAnalysisResult = (type: string, result: AnalysisResult) => {
    setAnalysisResults(prev => ({ ...prev, [type]: result }));
  };

  return (
    <StockContext.Provider
      value={{
        stock,
        setStock: (newStock) => {
          if (newStock !== stock) {
            setStock(newStock);
            setAnalysisResults({});
            setQuickViewResult(null);
          } else {
            setStock(newStock);
          }
        },
        stockPrice,
        setStockPrice,
        analysisResults,
        setAnalysisResult,
        quickViewResult,
        setQuickViewResult,
        isAnalyzing,
        setIsAnalyzing,
      }}
    >
      {children}
    </StockContext.Provider>
  );
};
