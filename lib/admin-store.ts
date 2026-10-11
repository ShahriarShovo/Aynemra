// lib/admin-store.ts
// Client-side persistent reactive store simulating a complete backend database.
// Designed with clean schemas so the backend team can easily reproduce the API endpoints.

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "super_admin" | "admin" | "editor" | "user";
  plan: "free" | "pro_monthly" | "pro_yearly" | "enterprise";
  status: "active" | "suspended" | "inactive";
  resumesCount: number;
  joinedAt: string;
  lastLoginAt: string;
  country: string;
  phone?: string;
  bio?: string;
}

export interface TemplateItem {
  id: string;
  name: string;
  slug: string;
  category: "Corporate" | "Creative" | "Modern" | "Executive" | "Minimal";
  isPremium: boolean;
  status: "active" | "draft" | "archived";
  image: string;
  totalUses: number;
  atsScore: number; // e.g. 98%
  tags: string[];
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeDoc {
  id: string;
  title: string;
  userId: string;
  userName: string;
  userEmail: string;
  templateId: string;
  templateName: string;
  completeness: number; // 0 - 100
  atsScore: number;
  status: "published" | "draft" | "flagged";
  createdAt: string;
  updatedAt: string;
  views: number;
  downloads: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  plan: string;
  amount: number;
  currency: string;
  status: "succeeded" | "pending" | "refunded" | "failed";
  paymentMethod: "Stripe" | "PayPal" | "Apple Pay" | "Card";
  date: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  slug: string;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
  quotaResumes: number;
  aiCredits: number;
  isPopular: boolean;
  isActive: boolean;
  badge?: string;
}

export interface SupportTicketMessage {
  id: string;
  sender: "customer" | "admin";
  senderName: string;
  text: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  customerName: string;
  customerEmail: string;
  priority: "urgent" | "high" | "normal" | "low";
  status: "open" | "in_progress" | "resolved";
  category: "Billing" | "Bug Report" | "Feature Request" | "Template Issue" | "General";
  messages: SupportTicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  adminName: string;
  adminEmail: string;
  action: string;
  target: string;
  timestamp: string;
  ipAddress: string;
  details: string;
}

export interface SystemSettings {
  platformName: string;
  supportEmail: string;
  currency: string;
  maintenanceMode: boolean;
  allowSignups: boolean;
  freeExportQuota: number;
  aiTokensLimit: number;
  emailNotifications: boolean;
  webhooksUrl: string;
  atsEngineVersion: string;
  autoApproveTemplates: boolean;
}

// Default initial datasets
export const INITIAL_USERS: User[] = [
  {
    id: "usr_001",
    name: "Shahriar Shovo",
    email: "shahriar@aynemra.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    role: "super_admin",
    plan: "enterprise",
    status: "active",
    resumesCount: 12,
    joinedAt: "2026-01-10",
    lastLoginAt: "Just now",
    country: "Bangladesh",
    phone: "+880 1711-223344",
    bio: "Lead Developer & System Architect"
  },
  {
    id: "usr_002",
    name: "Alex Morgan",
    email: "alex.morgan@techcorp.io",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    role: "user",
    plan: "pro_yearly",
    status: "active",
    resumesCount: 4,
    joinedAt: "2026-02-14",
    lastLoginAt: "2 hours ago",
    country: "United States",
    phone: "+1 (555) 234-5678",
    bio: "Senior Full-Stack Engineer"
  },
  {
    id: "usr_003",
    name: "Sophia Ramirez",
    email: "sophia.r@designhub.co",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    role: "editor",
    plan: "pro_monthly",
    status: "active",
    resumesCount: 7,
    joinedAt: "2026-03-01",
    lastLoginAt: "Yesterday",
    country: "Spain",
    phone: "+34 612 345 678",
    bio: "UI/UX Product Designer"
  },
  {
    id: "usr_004",
    name: "David Kim",
    email: "david.kim@fintech.net",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    role: "user",
    plan: "free",
    status: "active",
    resumesCount: 1,
    joinedAt: "2026-03-12",
    lastLoginAt: "3 days ago",
    country: "South Korea",
    bio: "Financial Analyst"
  },
  {
    id: "usr_005",
    name: "Elena Rostova",
    email: "elena.r@innovate.org",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    role: "admin",
    plan: "enterprise",
    status: "active",
    resumesCount: 15,
    joinedAt: "2026-01-22",
    lastLoginAt: "10 mins ago",
    country: "Germany",
    bio: "Talent Acquisition Director"
  },
  {
    id: "usr_006",
    name: "Marcus Vance",
    email: "marcus.vance@spambot.xyz",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    role: "user",
    plan: "free",
    status: "suspended",
    resumesCount: 0,
    joinedAt: "2026-04-02",
    lastLoginAt: "1 week ago",
    country: "Brazil",
    bio: "Suspended for suspicious mass creation"
  },
  {
    id: "usr_007",
    name: "Chloe Zhang",
    email: "chloe.zhang@datascience.ai",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    role: "user",
    plan: "pro_monthly",
    status: "active",
    resumesCount: 3,
    joinedAt: "2026-04-18",
    lastLoginAt: "5 hours ago",
    country: "Canada",
    bio: "Machine Learning Researcher"
  },
  {
    id: "usr_008",
    name: "Liam O'Connor",
    email: "liam.oconnor@dublin.ie",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    role: "user",
    plan: "free",
    status: "inactive",
    resumesCount: 2,
    joinedAt: "2026-02-28",
    lastLoginAt: "2 weeks ago",
    country: "Ireland"
  }
];

export const INITIAL_TEMPLATES: TemplateItem[] = [
  {
    id: "tpl_1",
    name: "The Professional",
    slug: "template-1",
    category: "Corporate",
    isPremium: false,
    status: "active",
    image: "/landing_page/templates/template-1.png",
    totalUses: 4892,
    atsScore: 99,
    tags: ["ATS-Ready", "Classic", "Clean", "Corporate"],
    description: "Battle-tested 2-column executive resume engineered for maximum ATS readability.",
    createdAt: "2026-01-01",
    updatedAt: "2026-04-05"
  },
  {
    id: "tpl_2",
    name: "Modern Tech",
    slug: "template-2",
    category: "Creative",
    isPremium: true,
    status: "active",
    image: "/landing_page/templates/template-2.png",
    totalUses: 3410,
    atsScore: 96,
    tags: ["Tech", "Modern", "Skill-Highlights", "Vibrant"],
    description: "Contemporary design optimized for developers, data scientists, and digital creatives.",
    createdAt: "2026-01-15",
    updatedAt: "2026-04-08"
  },
  {
    id: "tpl_3",
    name: "Executive Suite",
    slug: "template-3",
    category: "Executive",
    isPremium: true,
    status: "active",
    image: "/landing_page/templates/template-3.png",
    totalUses: 2980,
    atsScore: 98,
    tags: ["Leadership", "High-Impact", "Portfolio", "Philosophy"],
    description: "Premium layout featuring executive bio, key achievements, and philosophy section.",
    createdAt: "2026-02-01",
    updatedAt: "2026-04-10"
  }
];

export const INITIAL_RESUMES: ResumeDoc[] = [
  {
    id: "res_001",
    title: "Senior Product Manager - Google Track",
    userId: "usr_001",
    userName: "Shahriar Shovo",
    userEmail: "shahriar@aynemra.com",
    templateId: "tpl_1",
    templateName: "The Professional",
    completeness: 100,
    atsScore: 98,
    status: "published",
    createdAt: "2026-04-01",
    updatedAt: "2 hours ago",
    views: 342,
    downloads: 48
  },
  {
    id: "res_002",
    title: "Full-Stack Tech Lead & DevOps",
    userId: "usr_002",
    userName: "Alex Morgan",
    userEmail: "alex.morgan@techcorp.io",
    templateId: "tpl_2",
    templateName: "Modern Tech",
    completeness: 92,
    atsScore: 96,
    status: "published",
    createdAt: "2026-03-25",
    updatedAt: "3 days ago",
    views: 189,
    downloads: 22
  },
  {
    id: "res_003",
    title: "UX/UI Brand Specialist",
    userId: "usr_003",
    userName: "Sophia Ramirez",
    userEmail: "sophia.r@designhub.co",
    templateId: "tpl_3",
    templateName: "Executive Suite",
    completeness: 88,
    atsScore: 94,
    status: "published",
    createdAt: "2026-04-08",
    updatedAt: "Yesterday",
    views: 95,
    downloads: 14
  },
  {
    id: "res_004",
    title: "Junior Data Analyst Entry",
    userId: "usr_004",
    userName: "David Kim",
    userEmail: "david.kim@fintech.net",
    templateId: "tpl_1",
    templateName: "The Professional",
    completeness: 65,
    atsScore: 82,
    status: "draft",
    createdAt: "2026-04-09",
    updatedAt: "4 days ago",
    views: 12,
    downloads: 1
  },
  {
    id: "res_005",
    title: "Crypto Promo Spammer Resume (Suspicious)",
    userId: "usr_006",
    userName: "Marcus Vance",
    userEmail: "marcus.vance@spambot.xyz",
    templateId: "tpl_1",
    templateName: "The Professional",
    completeness: 30,
    atsScore: 40,
    status: "flagged",
    createdAt: "2026-04-02",
    updatedAt: "1 week ago",
    views: 4,
    downloads: 0
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "txn_101",
    invoiceNumber: "INV-2026-0401",
    customerId: "usr_002",
    customerName: "Alex Morgan",
    customerEmail: "alex.morgan@techcorp.io",
    plan: "Pro Yearly ($99.00/yr)",
    amount: 99.00,
    currency: "USD",
    status: "succeeded",
    paymentMethod: "Stripe",
    date: "2026-04-01 14:22"
  },
  {
    id: "txn_102",
    invoiceNumber: "INV-2026-0402",
    customerId: "usr_003",
    customerName: "Sophia Ramirez",
    customerEmail: "sophia.r@designhub.co",
    plan: "Pro Monthly ($12.00/mo)",
    amount: 12.00,
    currency: "USD",
    status: "succeeded",
    paymentMethod: "Apple Pay",
    date: "2026-04-03 09:15"
  },
  {
    id: "txn_103",
    invoiceNumber: "INV-2026-0403",
    customerId: "usr_007",
    customerName: "Chloe Zhang",
    customerEmail: "chloe.zhang@datascience.ai",
    plan: "Pro Monthly ($12.00/mo)",
    amount: 12.00,
    currency: "USD",
    status: "succeeded",
    paymentMethod: "Stripe",
    date: "2026-04-05 18:40"
  },
  {
    id: "txn_104",
    invoiceNumber: "INV-2026-0404",
    customerId: "usr_005",
    customerName: "Elena Rostova",
    customerEmail: "elena.r@innovate.org",
    plan: "Enterprise Team Annual",
    amount: 399.00,
    currency: "USD",
    status: "succeeded",
    paymentMethod: "Card",
    date: "2026-04-07 11:05"
  },
  {
    id: "txn_105",
    invoiceNumber: "INV-2026-0405",
    customerId: "usr_008",
    customerName: "Liam O'Connor",
    customerEmail: "liam.oconnor@dublin.ie",
    plan: "Pro Monthly ($12.00/mo)",
    amount: 12.00,
    currency: "USD",
    status: "refunded",
    paymentMethod: "PayPal",
    date: "2026-04-08 16:30"
  }
];

export const INITIAL_PLANS: PricingPlan[] = [
  {
    id: "plan_free",
    name: "Starter Free",
    slug: "free",
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      "1 ATS-Friendly Resume",
      "Standard PDF Download",
      "Template The Professional",
      "Basic Spell Check"
    ],
    quotaResumes: 1,
    aiCredits: 3,
    isPopular: false,
    isActive: true
  },
  {
    id: "plan_pro",
    name: "Pro Professional",
    slug: "pro_monthly",
    priceMonthly: 12,
    priceYearly: 99,
    features: [
      "Unlimited Resumes & Cover Letters",
      "All Premium & Executive Templates",
      "High-Resolution PDF & Word Export",
      "Advanced AI ATS Keyword Matcher",
      "Custom Typography & Accent Colors",
      "Multi-Version Resume Duplication"
    ],
    quotaResumes: 999,
    aiCredits: 100,
    isPopular: true,
    isActive: true,
    badge: "Most Popular"
  },
  {
    id: "plan_enterprise",
    name: "Career Accelerator / Team",
    slug: "enterprise",
    priceMonthly: 39,
    priceYearly: 349,
    features: [
      "Everything in Pro",
      "Unlimited AI Generations & Critiques",
      "LinkedIn Profile Sync & Extraction",
      "Dedicated 1-on-1 ATS Review",
      "Custom Domain Resume Hosting",
      "Priority VIP Support 24/7"
    ],
    quotaResumes: 9999,
    aiCredits: 9999,
    isPopular: false,
    isActive: true,
    badge: "Best Value"
  }
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: "tkt_001",
    ticketNumber: "TK-8491",
    subject: "PDF margins cutoff when exporting with custom section",
    customerName: "Alex Morgan",
    customerEmail: "alex.morgan@techcorp.io",
    priority: "high",
    status: "open",
    category: "Bug Report",
    messages: [
      {
        id: "msg_1",
        sender: "customer",
        senderName: "Alex Morgan",
        text: "Hi support team, when downloading Template 2 with 4 work history items, the bottom 15px gets cut off on US Letter format.",
        timestamp: "Today at 10:14 AM"
      }
    ],
    createdAt: "2026-04-11 10:14",
    updatedAt: "2026-04-11 10:14"
  },
  {
    id: "tkt_002",
    ticketNumber: "TK-8490",
    subject: "Request VAT invoice for company reimbursement",
    customerName: "Elena Rostova",
    customerEmail: "elena.r@innovate.org",
    priority: "normal",
    status: "in_progress",
    category: "Billing",
    messages: [
      {
        id: "msg_2",
        sender: "customer",
        senderName: "Elena Rostova",
        text: "Could you please add our German tax UID to the recent invoice #INV-2026-0404?",
        timestamp: "Yesterday at 3:45 PM"
      },
      {
        id: "msg_3",
        sender: "admin",
        senderName: "Support Agent (You)",
        text: "Hello Elena, we are generating the updated receipt with your VAT identifier now.",
        timestamp: "Yesterday at 4:10 PM"
      }
    ],
    createdAt: "2026-04-10 15:45",
    updatedAt: "2026-04-10 16:10"
  },
  {
    id: "tkt_003",
    ticketNumber: "TK-8488",
    subject: "Would love a Dark Mode theme option for the builder canvas",
    customerName: "Sophia Ramirez",
    customerEmail: "sophia.r@designhub.co",
    priority: "low",
    status: "resolved",
    category: "Feature Request",
    messages: [
      {
        id: "msg_4",
        sender: "customer",
        senderName: "Sophia Ramirez",
        text: "Building resumes late at night is bright. Any chance for canvas dark mode?",
        timestamp: "3 days ago"
      },
      {
        id: "msg_5",
        sender: "admin",
        senderName: "Support Team",
        text: "Great suggestion Sophia! We have added canvas dark mode toggle to our upcoming Q2 roadmap.",
        timestamp: "2 days ago"
      }
    ],
    createdAt: "2026-04-08 11:20",
    updatedAt: "2026-04-09 14:00"
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log_1",
    adminName: "Shahriar Shovo",
    adminEmail: "shahriar@aynemra.com",
    action: "UPDATE_SYSTEM_SETTINGS",
    target: "Platform Config",
    timestamp: "15 minutes ago",
    ipAddress: "103.205.12.98",
    details: "Enabled ATS scoring v2.4 model and updated default export quota"
  },
  {
    id: "log_2",
    adminName: "Elena Rostova",
    adminEmail: "elena.r@innovate.org",
    action: "SUSPEND_USER",
    target: "User usr_006 (Marcus Vance)",
    timestamp: "2 hours ago",
    ipAddress: "194.88.10.4",
    details: "Flagged account for abnormal API submission burst"
  },
  {
    id: "log_3",
    adminName: "Shahriar Shovo",
    adminEmail: "shahriar@aynemra.com",
    action: "PUBLISH_TEMPLATE",
    target: "Executive Suite (template-3)",
    timestamp: "1 day ago",
    ipAddress: "103.205.12.98",
    details: "Released template-3 to Pro & Enterprise tiers"
  },
  {
    id: "log_4",
    adminName: "Elena Rostova",
    adminEmail: "elena.r@innovate.org",
    action: "ISSUE_REFUND",
    target: "Invoice INV-2026-0405 ($12.00)",
    timestamp: "3 days ago",
    ipAddress: "194.88.10.4",
    details: "Customer requested cancellation within 24h grace window"
  }
];

export const INITIAL_SETTINGS: SystemSettings = {
  platformName: "Aynemra CV Platform",
  supportEmail: "support@aynemra.com",
  currency: "USD",
  maintenanceMode: false,
  allowSignups: true,
  freeExportQuota: 1,
  aiTokensLimit: 5000,
  emailNotifications: true,
  webhooksUrl: "https://api.aynemra.com/webhooks/v1",
  atsEngineVersion: "v2.5.4-production",
  autoApproveTemplates: true
};

export type CurrencyCode = "USD" | "BDT" | "INR" | "EUR" | "GBP" | "CAD" | "AUD";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  exchangeRate: number; // relative to USD 1.0
}

export const REGIONAL_CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", label: "US Dollar ($)", exchangeRate: 1.0 },
  BDT: { code: "BDT", symbol: "৳", label: "Bangladeshi Taka (৳)", exchangeRate: 122.0 },
  INR: { code: "INR", symbol: "₹", label: "Indian Rupee (₹)", exchangeRate: 86.5 },
  EUR: { code: "EUR", symbol: "€", label: "Euro (€)", exchangeRate: 0.92 },
  GBP: { code: "GBP", symbol: "£", label: "British Pound (£)", exchangeRate: 0.79 },
  CAD: { code: "CAD", symbol: "C$", label: "Canadian Dollar (C$)", exchangeRate: 1.38 },
  AUD: { code: "AUD", symbol: "A$", label: "Australian Dollar (A$)", exchangeRate: 1.55 }
};

export function detectUserCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "USD";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.includes("Dhaka")) return "BDT";
    if (tz.includes("Kolkata") || tz.includes("Calcutta")) return "INR";
    if (tz.includes("London")) return "GBP";
    if (tz.includes("Europe")) return "EUR";
    if (tz.includes("Canada") || tz.includes("Toronto") || tz.includes("Vancouver")) return "CAD";
    if (tz.includes("Australia")) return "AUD";
    return "USD";
  } catch {
    return "USD";
  }
}

export function formatRegionalPrice(amountInUSD: number, currencyCode: CurrencyCode): string {
  const conf = REGIONAL_CURRENCIES[currencyCode] || REGIONAL_CURRENCIES.USD;
  const converted = amountInUSD * conf.exchangeRate;
  if (currencyCode === "BDT" || currencyCode === "INR") {
    return `${conf.symbol}${Math.round(converted).toLocaleString()}`;
  }
  return `${conf.symbol}${converted.toFixed(2)}`;
}

const STORAGE_KEYS = {
  USERS: "aynemra_admin_users",
  TEMPLATES: "aynemra_admin_templates",
  RESUMES: "aynemra_admin_resumes",
  TRANSACTIONS: "aynemra_admin_transactions",
  PLANS: "aynemra_admin_plans",
  TICKETS: "aynemra_admin_tickets",
  LOGS: "aynemra_admin_logs",
  SETTINGS: "aynemra_admin_settings",
  CURRENCY: "aynemra_admin_currency",
  DOWNLOAD_PRICE: "aynemra_admin_download_price"
};

// Safe client-side storage access
class AdminStoreService {
  private isClient(): boolean {
    return typeof window !== "undefined";
  }

  private notify() {
    if (this.isClient()) {
      window.dispatchEvent(new Event("admin_store_updated"));
    }
  }

  private getItem<T>(key: string, fallback: T): T {
    if (!this.isClient()) return fallback;
    try {
      const data = localStorage.getItem(key);
      if (!data) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return fallback;
      }
      return JSON.parse(data) as T;
    } catch {
      return fallback;
    }
  }

  private setItem<T>(key: string, value: T): void {
    if (!this.isClient()) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      this.notify();
    } catch (e) {
      console.error("Storage error:", e);
    }
  }

  // ──────── Users ────────
  getUsers(): User[] {
    return this.getItem<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  }

  getUser(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  }

  addUser(userData: Omit<User, "id" | "joinedAt" | "lastLoginAt" | "resumesCount">): User {
    const users = this.getUsers();
    const newUser: User = {
      ...userData,
      id: `usr_${Date.now().toString(36)}`,
      joinedAt: new Date().toISOString().split("T")[0],
      lastLoginAt: "Never",
      resumesCount: 0
    };
    users.unshift(newUser);
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addAuditLog("CREATE_USER", `User ${newUser.name} (${newUser.email})`, `Created with role ${newUser.role}`);
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addAuditLog("UPDATE_USER", `User ${users[idx].name}`, `Updated fields: ${Object.keys(updates).join(", ")}`);
    return users[idx];
  }

  deleteUser(id: string): boolean {
    const users = this.getUsers();
    const target = users.find((u) => u.id === id);
    if (!target) return false;
    const filtered = users.filter((u) => u.id !== id);
    this.setItem(STORAGE_KEYS.USERS, filtered);
    this.addAuditLog("DELETE_USER", `User ${target.name} (${target.email})`, "User permanently removed");
    return true;
  }

  bulkUpdateUserStatus(ids: string[], status: User["status"]): void {
    const users = this.getUsers();
    const updated = users.map((u) => (ids.includes(u.id) ? { ...u, status } : u));
    this.setItem(STORAGE_KEYS.USERS, updated);
    this.addAuditLog("BULK_UPDATE_USER_STATUS", `${ids.length} users`, `Changed status to ${status}`);
  }

  bulkDeleteUsers(ids: string[]): void {
    const users = this.getUsers();
    const remaining = users.filter((u) => !ids.includes(u.id));
    this.setItem(STORAGE_KEYS.USERS, remaining);
    this.addAuditLog("BULK_DELETE_USERS", `${ids.length} users`, "Batch deleted users");
  }

  // ──────── Templates ────────
  getTemplates(): TemplateItem[] {
    const list = this.getItem<TemplateItem[]>(STORAGE_KEYS.TEMPLATES, INITIAL_TEMPLATES);
    const allowedSlugs = ["template-1", "template-2", "template-3"];
    const filtered = list.filter((t) => allowedSlugs.includes(t.slug));
    if (filtered.length < 3) {
      this.setItem(STORAGE_KEYS.TEMPLATES, INITIAL_TEMPLATES);
      return INITIAL_TEMPLATES;
    }
    return filtered;
  }

  toggleTemplatePremium(id: string): TemplateItem | null {
    const templates = this.getTemplates();
    const tpl = templates.find((t) => t.id === id);
    if (!tpl) return null;
    return this.updateTemplate(id, { isPremium: !tpl.isPremium });
  }

  addTemplate(tplData: Omit<TemplateItem, "id" | "createdAt" | "updatedAt" | "totalUses">): TemplateItem {
    const templates = this.getTemplates();
    const newTpl: TemplateItem = {
      ...tplData,
      id: `tpl_${Date.now().toString(36)}`,
      totalUses: 0,
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: "Just now"
    };
    templates.unshift(newTpl);
    this.setItem(STORAGE_KEYS.TEMPLATES, templates);
    this.addAuditLog("CREATE_TEMPLATE", `Template: ${newTpl.name}`, `Category: ${newTpl.category}, Premium: ${newTpl.isPremium}`);
    return newTpl;
  }

  updateTemplate(id: string, updates: Partial<TemplateItem>): TemplateItem | null {
    const templates = this.getTemplates();
    const idx = templates.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    templates[idx] = { ...templates[idx], ...updates, updatedAt: "Just now" };
    this.setItem(STORAGE_KEYS.TEMPLATES, templates);
    this.addAuditLog("UPDATE_TEMPLATE", `Template: ${templates[idx].name}`, `Updated properties: ${Object.keys(updates).join(", ")}`);
    return templates[idx];
  }

  toggleTemplateStatus(id: string): TemplateItem | null {
    const templates = this.getTemplates();
    const tpl = templates.find((t) => t.id === id);
    if (!tpl) return null;
    const nextStatus = tpl.status === "active" ? "draft" : "active";
    return this.updateTemplate(id, { status: nextStatus });
  }

  deleteTemplate(id: string): boolean {
    const templates = this.getTemplates();
    const target = templates.find((t) => t.id === id);
    if (!target) return false;
    const filtered = templates.filter((t) => t.id !== id);
    this.setItem(STORAGE_KEYS.TEMPLATES, filtered);
    this.addAuditLog("DELETE_TEMPLATE", `Template: ${target.name}`, "Template deleted");
    return true;
  }

  // ──────── Resumes / Documents ────────
  getResumes(): ResumeDoc[] {
    return this.getItem<ResumeDoc[]>(STORAGE_KEYS.RESUMES, INITIAL_RESUMES);
  }

  toggleResumeFlag(id: string): ResumeDoc | null {
    const resumes = this.getResumes();
    const idx = resumes.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const current = resumes[idx];
    const newStatus = current.status === "flagged" ? "published" : "flagged";
    resumes[idx] = { ...current, status: newStatus, updatedAt: "Just now" };
    this.setItem(STORAGE_KEYS.RESUMES, resumes);
    this.addAuditLog("MODERATE_RESUME", `Resume: ${current.title}`, `Status changed to ${newStatus}`);
    return resumes[idx];
  }

  deleteResume(id: string): boolean {
    const resumes = this.getResumes();
    const target = resumes.find((r) => r.id === id);
    if (!target) return false;
    const filtered = resumes.filter((r) => r.id !== id);
    this.setItem(STORAGE_KEYS.RESUMES, filtered);
    this.addAuditLog("DELETE_RESUME", `Resume: ${target.title}`, `Deleted from system`);
    return true;
  }

  // ──────── Transactions ────────
  getTransactions(): Transaction[] {
    return this.getItem<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
  }

  refundTransaction(id: string): Transaction | null {
    const txns = this.getTransactions();
    const idx = txns.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    txns[idx] = { ...txns[idx], status: "refunded" };
    this.setItem(STORAGE_KEYS.TRANSACTIONS, txns);
    this.addAuditLog("REFUND_TRANSACTION", `Invoice: ${txns[idx].invoiceNumber}`, `Amount: $${txns[idx].amount}`);
    return txns[idx];
  }

  // ──────── Pricing Plans ────────
  getPlans(): PricingPlan[] {
    return this.getItem<PricingPlan[]>(STORAGE_KEYS.PLANS, INITIAL_PLANS);
  }

  updatePlan(id: string, updates: Partial<PricingPlan>): PricingPlan | null {
    const plans = this.getPlans();
    const idx = plans.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    plans[idx] = { ...plans[idx], ...updates };
    this.setItem(STORAGE_KEYS.PLANS, plans);
    this.addAuditLog("UPDATE_PLAN", `Plan: ${plans[idx].name}`, `Updated pricing & quota details`);
    return plans[idx];
  }

  // ──────── Support Tickets ────────
  getTickets(): SupportTicket[] {
    return this.getItem<SupportTicket[]>(STORAGE_KEYS.TICKETS, INITIAL_TICKETS);
  }

  addTicketReply(ticketId: string, text: string): SupportTicket | null {
    const tickets = this.getTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) return null;
    const newMsg: SupportTicketMessage = {
      id: `msg_${Date.now()}`,
      sender: "admin",
      senderName: "Support Agent (You)",
      text,
      timestamp: "Just now"
    };
    tickets[idx].messages.push(newMsg);
    tickets[idx].status = "in_progress";
    tickets[idx].updatedAt = "Just now";
    this.setItem(STORAGE_KEYS.TICKETS, tickets);
    this.addAuditLog("REPLY_TICKET", `Ticket: ${tickets[idx].ticketNumber}`, `Sent response message`);
    return tickets[idx];
  }

  updateTicketStatus(ticketId: string, status: SupportTicket["status"]): SupportTicket | null {
    const tickets = this.getTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) return null;
    tickets[idx].status = status;
    tickets[idx].updatedAt = "Just now";
    this.setItem(STORAGE_KEYS.TICKETS, tickets);
    this.addAuditLog("UPDATE_TICKET_STATUS", `Ticket: ${tickets[idx].ticketNumber}`, `Status: ${status}`);
    return tickets[idx];
  }

  // ──────── Audit Logs ────────
  getAuditLogs(): AuditLog[] {
    return this.getItem<AuditLog[]>(STORAGE_KEYS.LOGS, INITIAL_AUDIT_LOGS);
  }

  addAuditLog(action: string, target: string, details: string): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      adminName: "Shahriar Shovo",
      adminEmail: "shahriar@aynemra.com",
      action,
      target,
      timestamp: "Just now",
      ipAddress: "127.0.0.1",
      details
    };
    logs.unshift(newLog);
    // Keep max 100 logs
    if (logs.length > 100) logs.pop();
    this.setItem(STORAGE_KEYS.LOGS, logs);
  }

  // ──────── System Settings ────────
  getSettings(): SystemSettings {
    return this.getItem<SystemSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }

  updateSettings(updates: Partial<SystemSettings>): SystemSettings {
    const current = this.getSettings();
    const updated = { ...current, ...updates };
    this.setItem(STORAGE_KEYS.SETTINGS, updated);
    this.addAuditLog("UPDATE_SYSTEM_SETTINGS", "System Config", `Modified: ${Object.keys(updates).join(", ")}`);
    return updated;
  }

  // ──────── Regional Currency & Download Pricing ────────
  getActiveCurrency(): CurrencyCode {
    return this.getItem<CurrencyCode>(STORAGE_KEYS.CURRENCY, detectUserCurrency());
  }

  setActiveCurrency(currency: CurrencyCode): void {
    this.setItem(STORAGE_KEYS.CURRENCY, currency);
  }

  getDownloadPrice(): { baseUsd: number; promoUsd: number; promoActive: boolean } {
    return this.getItem(STORAGE_KEYS.DOWNLOAD_PRICE, {
      baseUsd: 2.99,
      promoUsd: 1.99,
      promoActive: true
    });
  }

  setDownloadPrice(config: { baseUsd: number; promoUsd: number; promoActive: boolean }): void {
    this.setItem(STORAGE_KEYS.DOWNLOAD_PRICE, config);
    this.addAuditLog("UPDATE_PRICING", "Paywall Pricing", `Base: $${config.baseUsd}, Promo: $${config.promoUsd}`);
  }

  // ──────── Platform Reset & Database Import/Export ────────
  resetToDefaults(): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
    localStorage.setItem(STORAGE_KEYS.RESUMES, JSON.stringify(INITIAL_RESUMES));
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
    localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(INITIAL_PLANS));
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(INITIAL_TICKETS));
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
    this.notify();
  }

  exportAllDataJSON(): string {
    const exportBundle = {
      metadata: {
        exportedAt: new Date().toISOString(),
        version: "1.0.0",
        platform: "Aynemra CV Builder Admin Suite"
      },
      users: this.getUsers(),
      templates: this.getTemplates(),
      resumes: this.getResumes(),
      transactions: this.getTransactions(),
      plans: this.getPlans(),
      tickets: this.getTickets(),
      settings: this.getSettings(),
      logs: this.getAuditLogs()
    };
    return JSON.stringify(exportBundle, null, 2);
  }

  importDataJSON(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.users) localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(data.users));
      if (data.templates) localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(data.templates));
      if (data.resumes) localStorage.setItem(STORAGE_KEYS.RESUMES, JSON.stringify(data.resumes));
      if (data.transactions) localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(data.transactions));
      if (data.plans) localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(data.plans));
      if (data.tickets) localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(data.tickets));
      if (data.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
      this.notify();
      return true;
    } catch (err) {
      console.error("Invalid import JSON", err);
      return false;
    }
  }
}

export const adminStore = new AdminStoreService();
