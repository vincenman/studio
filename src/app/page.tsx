'use client';

import { useState, type ComponentType, useMemo } from 'react';
import {
  BookText,
  Bot,
  Calculator,
  CandlestickChart,
  Filter,
  History,
  LayoutDashboard,
  LineChart,
  Newspaper,
  ShieldAlert,
  LogOut,
  LogIn,
  ClipboardList,
} from 'lucide-react';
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
} from '@/components/ui/sidebar';
import StockQuickView from '@/components/stock-quick-view';
import FinancialReportReader from '@/components/financial-report-reader';
import NewsSentimentAnalysis from '@/components/news-sentiment-analysis';
import TechnicalAnalysis from '@/components/technical-analysis';
import StockScreener from '@/components/stock-screener';
import RiskAssessment from '@/components/risk-assessment';
import ValuationAnalysis from '@/components/valuation-analysis';
import ComprehensiveDashboard from '@/components/comprehensive-dashboard';
import { StockProvider } from '@/contexts/stock-context';
import SearchedStock from '@/components/searched-stock';
import AuditLog from '@/components/audit-log';
import { useFirebase } from '@/firebase';
import { initiateGoogleSignIn, initiateSignOut } from '@/firebase/non-blocking-login';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const ADMIN_EMAIL = "vincentman1027@gmail.com";

type TabID =
  | 'dashboard'
  | 'quick-view'
  | 'report-reader'
  | 'sentiment-analysis'
  | 'technical-analysis'
  | 'stock-screener'
  | 'risk-assessment'
  | 'valuation-analysis'
  | 'searched-stock'
  | 'audit-log';

interface Tab {
  id: TabID;
  title: string;
  icon: ComponentType<{ className?: string }>;
  component: (props: any) => JSX.Element;
  adminOnly?: boolean;
}

const TABS: Tab[] = [
  { id: 'dashboard', title: '綜合儀表板', icon: LayoutDashboard, component: ComprehensiveDashboard },
  { id: 'quick-view', title: 'AI 快速了解股票', icon: Newspaper, component: StockQuickView },
  { id: 'report-reader', title: 'AI幫你讀財報', icon: BookText, component: FinancialReportReader },
  { id: 'sentiment-analysis', title: 'AI新聞情緒分析', icon: LineChart, component: NewsSentimentAnalysis },
  { id: 'technical-analysis', title: 'AI技術指標分析', icon: CandlestickChart, component: TechnicalAnalysis },
  { id: 'stock-screener', title: 'AI選股策略', icon: Filter, component: StockScreener },
  { id: 'risk-assessment', title: 'AI風險評估', icon: ShieldAlert, component: RiskAssessment },
  { id: 'valuation-analysis', title: 'AI估值分析', icon: Calculator, component: ValuationAnalysis },
  { id: 'searched-stock', title: '搜尋紀錄', icon: History, component: SearchedStock },
  { id: 'audit-log', title: '使用者登入紀錄', icon: ClipboardList, component: AuditLog, adminOnly: true },
];

function LoginPage() {
  const { auth } = useFirebase();
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">歡迎來到 AI 美股洞察</CardTitle>
          <CardDescription>請登入以繼續</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={() => auth && initiateGoogleSignIn(auth)}
          >
            <svg
              className="mr-2 h-4 w-4"
              aria-hidden="true"
              focusable="false"
              data-prefix="fab"
              data-icon="google"
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 488 512"
            >
              <path
                fill="currentColor"
                d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-72.2 68.7C305.5 102.3 277.8 88 248 88c-77.3 0-140 62.7-140 140s62.7 140 140 140c83.6 0 120.3-59.5 124.5-89.8H248v-85.3h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"
              ></path>
            </svg>
            使用 Google 帳戶登入
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function UserProfile() {
  const { user, auth } = useFirebase();

  if (!user) return null;

  const handleLogout = () => {
    if (auth) {
      initiateSignOut(auth);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
            <AvatarFallback>
              {user.displayName?.charAt(0) || user.email?.charAt(0)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>登出</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


function AppContent() {
  const [activeTab, setActiveTab] = useState<TabID>('dashboard');
  const { setOpenMobile, isMobile } = useSidebar();
  const { user, isUserLoading } = useFirebase();

  const isAdmin = user?.email === ADMIN_EMAIL;
  
  const visibleTabs = useMemo(() => TABS.filter(tab => !tab.adminOnly || isAdmin), [isAdmin]);

  const activeTabInfo = useMemo(() => visibleTabs.find((tab) => tab.id === activeTab), [activeTab, visibleTabs]);
  const ActiveComponent = activeTabInfo?.component;

  const handleTabClick = (tabId: TabID) => {
    setActiveTab(tabId);
    if (isMobile) {
      setOpenMobile(false);
    }
  };
  
  if (isUserLoading) {
    return <div className="flex h-screen items-center justify-center">載入中...</div>;
  }

  if (!user) {
    return <LoginPage />;
  }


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
            {visibleTabs.map((tab) => (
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
          <div className="ml-auto">
            <UserProfile />
          </div>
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
