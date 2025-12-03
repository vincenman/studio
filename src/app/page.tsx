"use client";

import { useState, type ComponentType, useMemo } from "react";
import { BookText, Bot, Calculator, CandlestickChart, Filter, History, LayoutDashboard, LineChart, Newspaper, ShieldAlert } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import StockQuickView from "@/components/stock-quick-view";
import FinancialReportReader from "@/components/financial-report-reader";
import NewsSentimentAnalysis from "@/components/news-sentiment-analysis";
import TechnicalAnalysis from "@/components/technical-analysis";
import StockScreener from "@/components/stock-screener";
import RiskAssessment from "@/components/risk-assessment";
import ValuationAnalysis from "@/components/valuation-analysis";
import ComprehensiveDashboard from "@/components/comprehensive-dashboard";
import { StockProvider } from "@/contexts/stock-context";
import SearchedStock from "@/components/searched-stock";

type TabID = "dashboard" | "quick-view" | "report-reader" | "sentiment-analysis" | "technical-analysis" | "stock-screener" | "risk-assessment" | "valuation-analysis" | "searched-stock";

interface Tab {
  id: TabID;
  title: string;
  icon: ComponentType<{ className?: string }>;
  component: (props: any) => JSX.Element;
}

const TABS: Tab[] = [
  { id: "dashboard", title: "綜合儀表板", icon: LayoutDashboard, component: ComprehensiveDashboard },
  { id: "quick-view", title: "AI 快速了解股票", icon: Newspaper, component: StockQuickView },
  { id: "report-reader", title: "AI幫你讀財報", icon: BookText, component: FinancialReportReader },
  { id: "sentiment-analysis", title: "AI新聞情緒分析", icon: LineChart, component: NewsSentimentAnalysis },
  { id: "technical-analysis", title: "AI技術指標分析", icon: CandlestickChart, component: TechnicalAnalysis },
  { id: "stock-screener", title: "AI選股策略", icon: Filter, component: StockScreener },
  { id: "risk-assessment", title: "AI風險評估", icon: ShieldAlert, component: RiskAssessment },
  { id: "valuation-analysis", title: "AI估值分析", icon: Calculator, component: ValuationAnalysis },
  { id: "searched-stock", title: "搜尋紀錄", icon: History, component: SearchedStock },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabID>("dashboard");
  const { setOpenMobile, isMobile } = useSidebar();

  const activeTabInfo = useMemo(() => TABS.find((tab) => tab.id === activeTab), [activeTab]);
  const ActiveComponent = activeTabInfo?.component;

  const handleTabClick = (tabId: TabID) => {
    setActiveTab(tabId);
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <>
      <Sidebar>
        <SidebarHeader>
          <div className="flex h-14 items-center gap-3 border-b px-3 lg:h-[60px] lg:px-4">
            <Bot className="h-6 w-6 text-primary" />
            <h1 className="text-lg font-semibold whitespace-nowrap group-data-[collapsible=icon]:hidden">
              AI 美股洞察
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {TABS.map((tab) => (
              <SidebarMenuItem key={tab.id}>
                <SidebarMenuButton
                  onClick={() => handleTabClick(tab.id)}
                  isActive={activeTab === tab.id}
                  tooltip={tab.title}
                >
                  <tab.icon />
                  <span>{tab.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
          <SidebarTrigger className="shrink-0" />
          <h2 className="text-xl font-semibold">{activeTabInfo?.title}</h2>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          {ActiveComponent && <ActiveComponent />}
        </main>
      </SidebarInset>
    </>
  );
}


export default function Home() {
  return (
    <StockProvider>
      <SidebarProvider>
        <AppContent />
      </SidebarProvider>
    </StockProvider>
  );
}
