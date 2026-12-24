/** Local fallback for the live catalog exposed by the user frontend at /api/subscription-modules. */
export type FrontendMenuItem = { slug: string; label: string; group: string; description: string };
export type FrontendModuleCategory = { slug: string; name: string; description: string; groups: string[]; items: FrontendMenuItem[]; enabled: boolean };

export const frontendModuleCatalog: FrontendModuleCategory[] = [
  { slug: "workspace", name: "Workspace", description: "Personal workspace, dashboard and saved trading activity.", groups: ["PERSONAL WORKSPACE"], enabled: true, items: [
    { slug: "ai-assistant", label: "AI assistant", group: "PERSONAL WORKSPACE", description: "AI-powered trading research and chat." },
    { slug: "tool-library", label: "Tool library", group: "PERSONAL WORKSPACE", description: "Browse the available research tools." },
    { slug: "overview", label: "Overview", group: "PERSONAL WORKSPACE", description: "Main trading workspace overview." },
    { slug: "trader-passport", label: "Trader Passport", group: "PERSONAL WORKSPACE", description: "Trading profile, markets and preferences." },
    { slug: "watchlist", label: "Watchlist", group: "PERSONAL WORKSPACE", description: "Saved instruments and market watchlist." },
    { slug: "alerts", label: "Alerts", group: "PERSONAL WORKSPACE", description: "Saved price alerts." },
    { slug: "journal", label: "Journal", group: "PERSONAL WORKSPACE", description: "Personal trading notes and journal." },
    { slug: "saved-analysis", label: "Saved analysis", group: "PERSONAL WORKSPACE", description: "Saved research and analysis." },
  ] },
  { slug: "analysis", name: "Analysis", description: "Charts, trading strategy and risk tools.", groups: ["ANALYSIS & RISK"], enabled: true, items: [
    { slug: "chart-strategy-ai", label: "Chart & Strategy AI", group: "ANALYSIS & RISK", description: "Chart and strategy research." },
    { slug: "calculators", label: "Calculators", group: "ANALYSIS & RISK", description: "Trading and position calculators." },
    { slug: "account-auditor", label: "Account Auditor", group: "ANALYSIS & RISK", description: "Review trading account conditions." },
    { slug: "risk-planner", label: "Risk Planner", group: "ANALYSIS & RISK", description: "Plan and review trading risk." },
    { slug: "pre-trade-checklist", label: "Pre-Trade Checklist", group: "ANALYSIS & RISK", description: "Pre-trade preparation checklist." },
    { slug: "ai-signal-analysis", label: "AI Signal Analysis", group: "ANALYSIS & RISK", description: "Generate a standalone AI trade signal from selected market evidence." },
  ] },
  { slug: "markets", name: "Markets", description: "Broker and prop firm discovery plus market intelligence.", groups: ["DISCOVERY", "MARKET INTELLIGENCE"], enabled: true, items: [
    { slug: "broker-comparison", label: "Broker comparison", group: "DISCOVERY", description: "Compare brokers, fees and regulations." },
    { slug: "prop-firm-comparison", label: "Prop firm comparison", group: "DISCOVERY", description: "Compare prop-firm challenges and rules." },
    { slug: "trading-news-ai", label: "Trading News AI", group: "MARKET INTELLIGENCE", description: "AI-assisted trading news research." },
    { slug: "economic-calendar", label: "Economic Calendar", group: "MARKET INTELLIGENCE", description: "Economic events and calendar data." },
    { slug: "why-market-moving", label: "Why Market Moving?", group: "MARKET INTELLIGENCE", description: "Research drivers behind market moves." },
    { slug: "central-bank-intelligence", label: "Central Bank Intelligence", group: "MARKET INTELLIGENCE", description: "Central-bank decisions and intelligence." },
    { slug: "news-impact-analyzer", label: "News Impact Analyzer", group: "MARKET INTELLIGENCE", description: "Analyze potential market news impact." },
    { slug: "daily-market-brief", label: "Daily Market Brief", group: "MARKET INTELLIGENCE", description: "Daily market research summary." },
  ] },
  { slug: "account", name: "Account", description: "Credits, subscriptions, feedback and support.", groups: ["ACCOUNT"], enabled: true, items: [
    { slug: "credits-usage", label: "Credits & Usage", group: "ACCOUNT", description: "Review credits and AI usage." },
    { slug: "subscriptions", label: "Subscriptions", group: "ACCOUNT", description: "View subscription plans and billing." },
    { slug: "polls-voting", label: "Polls & Voting", group: "ACCOUNT", description: "Community polls and feedback." },
    { slug: "help-resources", label: "Help & resources", group: "ACCOUNT", description: "Help centre and product resources." },
  ] },
];

export const frontendMenuSlugs = frontendModuleCatalog.flatMap((category) => category.items.map((item) => item.slug));
