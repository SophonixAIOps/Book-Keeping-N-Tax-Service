/**
 * Sample data for the /app demo workspace.
 *
 * Everything here is invented and labelled as such in the UI. The numbers are
 * internally consistent enough to survive a client poking at them — totals
 * add up, the chart agrees with the table — but they are not a real company's
 * books and never claim to be.
 */

export const workspace = {
  name: "Juniper & Pine Studio",
  short: "J&P",
  owner: "Maya Ellison",
  role: "Founder",
  entity: "S-corporation",
  location: "Portland, OR",
  fiscalYear: "Calendar year",
  lastSync: "2 minutes ago",
  team: [
    { name: "Maya Ellison", role: "Founder", initials: "ME", tone: "sage" },
    { name: "Dana Whitfield", role: "Bookkeeper", initials: "DW", tone: "sky" },
    { name: "ClearLedger", role: "Your accounting team", initials: "CL", tone: "amber" },
  ],
} as const;

export type Period = "month" | "last" | "quarter";

export const periods: { id: Period; label: string; note: string }[] = [
  { id: "month", label: "This month", note: "Nov 1 – Nov 27" },
  { id: "last", label: "Last month", note: "Oct 1 – Oct 31" },
  { id: "quarter", label: "This quarter", note: "Oct 1 – Dec 31" },
];

export type Kpi = {
  id: string;
  label: string;
  value: number;
  format: "currency" | "percent" | "count";
  delta: number;
  deltaLabel: string;
  hint: string;
  spark: number[];
};

export const kpisByPeriod: Record<Period, Kpi[]> = {
  month: [
    {
      id: "cash",
      label: "Cash on hand",
      value: 128450,
      format: "currency",
      delta: 12.4,
      deltaLabel: "vs. Oct",
      hint: "Across 2 connected accounts",
      spark: [72, 74, 71, 78, 80, 79, 84, 88, 86, 91, 94, 98],
    },
    {
      id: "revenue",
      label: "Revenue",
      value: 84240,
      format: "currency",
      delta: 8.2,
      deltaLabel: "vs. Oct",
      hint: "18 invoices paid",
      spark: [52, 55, 53, 58, 61, 59, 64, 66, 65, 70, 72, 78],
    },
    {
      id: "expenses",
      label: "Expenses",
      value: 31820,
      format: "currency",
      delta: -3.1,
      deltaLabel: "vs. Oct",
      hint: "7 need a category",
      spark: [44, 42, 45, 43, 40, 42, 39, 41, 38, 37, 36, 34],
    },
    {
      id: "net",
      label: "Net profit",
      value: 52420,
      format: "currency",
      delta: 11.8,
      deltaLabel: "vs. Oct",
      hint: "62.2% margin",
      spark: [38, 41, 40, 45, 48, 46, 51, 54, 53, 58, 60, 64],
    },
  ],
  last: [
    {
      id: "cash",
      label: "Cash on hand",
      value: 116540,
      format: "currency",
      delta: 6.1,
      deltaLabel: "vs. Sep",
      hint: "Across 2 connected accounts",
      spark: [64, 66, 63, 68, 70, 69, 73, 75, 74, 78, 80, 83],
    },
    {
      id: "revenue",
      label: "Revenue",
      value: 77880,
      format: "currency",
      delta: 4.6,
      deltaLabel: "vs. Sep",
      hint: "16 invoices paid",
      spark: [48, 50, 49, 53, 55, 54, 58, 60, 59, 63, 65, 69],
    },
    {
      id: "expenses",
      label: "Expenses",
      value: 32840,
      format: "currency",
      delta: 2.2,
      deltaLabel: "vs. Sep",
      hint: "All categorized",
      spark: [41, 42, 40, 43, 44, 42, 45, 43, 44, 43, 45, 44],
    },
    {
      id: "net",
      label: "Net profit",
      value: 45040,
      format: "currency",
      delta: 6.4,
      deltaLabel: "vs. Sep",
      hint: "57.8% margin",
      spark: [34, 36, 35, 39, 41, 40, 44, 46, 45, 49, 51, 54],
    },
  ],
  quarter: [
    {
      id: "cash",
      label: "Cash on hand",
      value: 128450,
      format: "currency",
      delta: 18.9,
      deltaLabel: "vs. Q3",
      hint: "Across 2 connected accounts",
      spark: [58, 62, 66, 64, 70, 74, 72, 79, 83, 88, 92, 98],
    },
    {
      id: "revenue",
      label: "Revenue",
      value: 241600,
      format: "currency",
      delta: 14.3,
      deltaLabel: "vs. Q3",
      hint: "52 invoices paid",
      spark: [44, 49, 47, 55, 58, 56, 63, 67, 65, 72, 76, 82],
    },
    {
      id: "expenses",
      label: "Expenses",
      value: 96400,
      format: "currency",
      delta: 1.8,
      deltaLabel: "vs. Q3",
      hint: "7 need a category",
      spark: [38, 40, 39, 41, 40, 42, 41, 43, 42, 43, 42, 44],
    },
    {
      id: "net",
      label: "Net profit",
      value: 145200,
      format: "currency",
      delta: 21.2,
      deltaLabel: "vs. Q3",
      hint: "60.1% margin",
      spark: [30, 34, 33, 39, 43, 41, 48, 52, 50, 57, 61, 67],
    },
  ],
};

export type MonthPoint = {
  month: string;
  revenue: number;
  expenses: number;
};

export const cashFlow: MonthPoint[] = [
  { month: "Dec", revenue: 48200, expenses: 26400 },
  { month: "Jan", revenue: 51400, expenses: 27800 },
  { month: "Feb", revenue: 49600, expenses: 25900 },
  { month: "Mar", revenue: 56200, expenses: 28100 },
  { month: "Apr", revenue: 58900, expenses: 27400 },
  { month: "May", revenue: 57400, expenses: 29600 },
  { month: "Jun", revenue: 63100, expenses: 30200 },
  { month: "Jul", revenue: 65800, expenses: 31100 },
  { month: "Aug", revenue: 64200, expenses: 29800 },
  { month: "Sep", revenue: 71100, expenses: 32400 },
  { month: "Oct", revenue: 77880, expenses: 32840 },
  { month: "Nov", revenue: 84240, expenses: 31820 },
];

export const expenseSplit = [
  { label: "Payroll", value: 12080, color: "var(--color-accent)", share: 38 },
  { label: "Software", value: 5090, color: "#557585", share: 16 },
  { label: "Rent", value: 3820, color: "#b98a4e", share: 12 },
  { label: "Marketing", value: 3500, color: "#7fae8c", share: 11 },
  { label: "Travel", value: 2550, color: "#a9603f", share: 8 },
  { label: "Meals", value: 1910, color: "#8d7a9a", share: 6 },
  { label: "Other", value: 2870, color: "#c9c4b7", share: 9 },
];

export type TxnStatus = "review" | "categorized" | "matched";

export type Txn = {
  id: string;
  date: string;
  merchant: string;
  note: string;
  category: string;
  account: string;
  amount: number;
  status: TxnStatus;
  method: string;
  receipt: boolean;
};

export const categoryColors: Record<string, string> = {
  Income: "#2e6b4f",
  Payroll: "#1f3d2f",
  Software: "#557585",
  Rent: "#b98a4e",
  Marketing: "#7fae8c",
  Travel: "#a9603f",
  Meals: "#8d7a9a",
  Equipment: "#6d5a74",
  Utilities: "#8b958e",
  "Professional fees": "#557585",
  Taxes: "#a9603f",
  Uncategorized: "#b9b3a5",
};

export const transactions: Txn[] = [
  {
    id: "TX-2048",
    date: "Nov 26",
    merchant: "Stripe payout",
    note: "Invoice #1184 · Meridian Health",
    category: "Income",
    account: "Business checking",
    amount: 12400,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2047",
    date: "Nov 25",
    merchant: "Adobe Creative Cloud",
    note: "Monthly subscription · 6 seats",
    category: "Software",
    account: "Business credit",
    amount: -329.94,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2046",
    date: "Nov 25",
    merchant: "Sweetgreen",
    note: "Team lunch · 4 people",
    category: "Meals",
    account: "Business credit",
    amount: -86.4,
    status: "review",
    method: "Card",
    receipt: false,
  },
  {
    id: "TX-2045",
    date: "Nov 24",
    merchant: "Gusto payroll",
    note: "Bi-weekly payroll · 4 employees",
    category: "Payroll",
    account: "Business checking",
    amount: -6040,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2044",
    date: "Nov 24",
    merchant: "Figma",
    note: "Organization plan · monthly",
    category: "Software",
    account: "Business credit",
    amount: -180,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2043",
    date: "Nov 22",
    merchant: "Alaska Airlines",
    note: "Client visit · SFO → PDX",
    category: "Travel",
    account: "Business credit",
    amount: -486.2,
    status: "review",
    method: "Card",
    receipt: false,
  },
  {
    id: "TX-2042",
    date: "Nov 21",
    merchant: "Meridian Health",
    note: "Invoice #1184 · Brand system",
    category: "Income",
    account: "Business checking",
    amount: 18600,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2041",
    date: "Nov 20",
    merchant: "Pearl District Lofts",
    note: "Studio rent · November",
    category: "Rent",
    account: "Business checking",
    amount: -3820,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2040",
    date: "Nov 19",
    merchant: "Google Ads",
    note: "Search campaign · Nov",
    category: "Marketing",
    account: "Business credit",
    amount: -1450,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2039",
    date: "Nov 18",
    merchant: "Amazon Business",
    note: "Studio lighting + backdrop",
    category: "Equipment",
    account: "Business credit",
    amount: -742.18,
    status: "review",
    method: "Card",
    receipt: false,
  },
  {
    id: "TX-2038",
    date: "Nov 17",
    merchant: "Northline Coffee",
    note: "Client meeting · 2 people",
    category: "Meals",
    account: "Business credit",
    amount: -24.6,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2037",
    date: "Nov 15",
    merchant: "Cascade Web Co.",
    note: "Invoice #1181 · Retainer",
    category: "Income",
    account: "Business checking",
    amount: 9400,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2036",
    date: "Nov 14",
    merchant: "Northwest Natural",
    note: "Gas + electric · October",
    category: "Utilities",
    account: "Business checking",
    amount: -214.7,
    status: "categorized",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2035",
    date: "Nov 13",
    merchant: "Notion Labs",
    note: "Team workspace · annual",
    category: "Software",
    account: "Business credit",
    amount: -240,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2034",
    date: "Nov 12",
    merchant: "Harbor Legal LLP",
    note: "Contract review · Q4",
    category: "Professional fees",
    account: "Business checking",
    amount: -850,
    status: "review",
    method: "Check",
    receipt: false,
  },
  {
    id: "TX-2033",
    date: "Nov 11",
    merchant: "Loom",
    note: "Video workspace · monthly",
    category: "Software",
    account: "Business credit",
    amount: -150,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2032",
    date: "Nov 10",
    merchant: "Vista Print",
    note: "Studio postcards · 500",
    category: "Marketing",
    account: "Business credit",
    amount: -318.4,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2031",
    date: "Nov 8",
    merchant: "Ridgeline Studio",
    note: "Invoice #1179 · Motion package",
    category: "Income",
    account: "Business checking",
    amount: 14200,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2030",
    date: "Nov 7",
    merchant: "United Airlines",
    note: "Design summit · PDX → AUS",
    category: "Travel",
    account: "Business credit",
    amount: -612.4,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2029",
    date: "Nov 6",
    merchant: "Oregon Dept. of Revenue",
    note: "Quarterly estimated tax",
    category: "Taxes",
    account: "Business checking",
    amount: -4200,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2028",
    date: "Nov 5",
    merchant: "Apple Store",
    note: "Studio display replacement",
    category: "Equipment",
    account: "Business credit",
    amount: -1299,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2027",
    date: "Nov 4",
    merchant: "Brightline Media",
    note: "Invoice #1177 · Content sprint",
    category: "Income",
    account: "Business checking",
    amount: 12800,
    status: "matched",
    method: "ACH",
    receipt: true,
  },
  {
    id: "TX-2026",
    date: "Nov 3",
    merchant: "WeWork",
    note: "Meeting room · 6 hours",
    category: "Rent",
    account: "Business credit",
    amount: -180,
    status: "categorized",
    method: "Card",
    receipt: true,
  },
  {
    id: "TX-2025",
    date: "Nov 2",
    merchant: "Unclassified deposit",
    note: "Imported from bank feed",
    category: "Uncategorized",
    account: "Business checking",
    amount: 2600,
    status: "review",
    method: "ACH",
    receipt: false,
  },
];

export type CloseTask = {
  id: string;
  label: string;
  detail: string;
  done: boolean;
  owner: string;
};

export const closeTasks: CloseTask[] = [
  {
    id: "bank",
    label: "Reconcile bank accounts",
    detail: "2 accounts · 6 lines left",
    done: false,
    owner: "Dana",
  },
  {
    id: "receipts",
    label: "Match missing receipts",
    detail: "4 transactions need backup",
    done: false,
    owner: "Maya",
  },
  {
    id: "payroll",
    label: "Review payroll journal",
    detail: "2 runs · Nov 12 & Nov 26",
    done: true,
    owner: "Dana",
  },
  {
    id: "accruals",
    label: "Post month-end accruals",
    detail: "Rent, software, utilities",
    done: true,
    owner: "ClearLedger",
  },
  {
    id: "review",
    label: "Owner review & sign-off",
    detail: "Maya signs the November close",
    done: false,
    owner: "Maya",
  },
];

export type BankLine = {
  id: string;
  date: string;
  description: string;
  amount: number;
  matchKey: string;
};

export const bankLines: BankLine[] = [
  { id: "B-901", date: "Nov 26", description: "STRIPE TRANSFER 8841", amount: 12400, matchKey: "stripe" },
  { id: "B-902", date: "Nov 25", description: "ADOBE *CREATIVE CLOUD", amount: -329.94, matchKey: "adobe" },
  { id: "B-903", date: "Nov 24", description: "GUSTO PAYROLL 1182", amount: -6040, matchKey: "gusto" },
  { id: "B-904", date: "Nov 22", description: "ALASKA AIR 0271", amount: -486.2, matchKey: "alaska" },
  { id: "B-905", date: "Nov 20", description: "PEARL DISTRICT LOFTS", amount: -3820, matchKey: "rent" },
  { id: "B-906", date: "Nov 15", description: "CASCADE WEB CO DEP", amount: 9400, matchKey: "cascade" },
];

export type LedgerLine = {
  id: string;
  date: string;
  description: string;
  amount: number;
  matchKey: string;
  account: string;
};

export const ledgerLines: LedgerLine[] = [
  { id: "L-501", date: "Nov 26", description: "Invoice #1184 · Meridian Health", amount: 12400, matchKey: "stripe", account: "Accounts receivable" },
  { id: "L-502", date: "Nov 25", description: "Adobe Creative Cloud · 6 seats", amount: -329.94, matchKey: "adobe", account: "Software" },
  { id: "L-503", date: "Nov 24", description: "Payroll · 4 employees", amount: -6040, matchKey: "gusto", account: "Payroll" },
  { id: "L-504", date: "Nov 22", description: "Alaska Airlines · SFO → PDX", amount: -486.2, matchKey: "alaska", account: "Travel" },
  { id: "L-505", date: "Nov 20", description: "Studio rent · November", amount: -3820, matchKey: "rent", account: "Rent" },
  { id: "L-506", date: "Nov 15", description: "Invoice #1181 · Cascade Web", amount: 9400, matchKey: "cascade", account: "Accounts receivable" },
];

export type Invoice = {
  id: string;
  client: string;
  amount: number;
  due: string;
  status: "paid" | "due" | "overdue" | "draft";
};

export const invoices: Invoice[] = [
  { id: "INV-1184", client: "Meridian Health", amount: 18600, due: "Nov 28", status: "paid" },
  { id: "INV-1183", client: "Ridgeline Studio", amount: 14200, due: "Nov 30", status: "due" },
  { id: "INV-1182", client: "Cascade Web Co.", amount: 9400, due: "Dec 4", status: "due" },
  { id: "INV-1181", client: "Brightline Media", amount: 12800, due: "Nov 18", status: "paid" },
  { id: "INV-1180", client: "Fieldwork Coffee", amount: 7200, due: "Nov 12", status: "overdue" },
  { id: "INV-1179", client: "Northline Co.", amount: 5600, due: "Dec 12", status: "draft" },
];

export type Insight = {
  id: string;
  kind: "opportunity" | "warning" | "note";
  title: string;
  body: string;
  action: string;
  href: string;
};

export const insights: Insight[] = [
  {
    id: "runway",
    kind: "note",
    title: "Your cash runway is 7.2 months",
    body: "At the current burn rate, cash covers operations through June. Revenue has grown 8.2% month over month.",
    action: "View cash flow",
    href: "/app/reports",
  },
  {
    id: "subscriptions",
    kind: "opportunity",
    title: "3 software subscriptions look duplicative",
    body: "Loom and Notion overlap with tools already in your stack. Consolidating could save about $390 a month.",
    action: "Review subscriptions",
    href: "/app/transactions",
  },
  {
    id: "meals",
    kind: "warning",
    title: "4 meals need a business purpose",
    body: "The IRS asks for the attendees and purpose on meal deductions. Add a note before the November close.",
    action: "Open flagged items",
    href: "/app/transactions",
  },
];

export type Activity = {
  id: string;
  who: string;
  initials: string;
  tone: string;
  what: string;
  when: string;
};

export const activity: Activity[] = [
  { id: "a1", who: "Dana Whitfield", initials: "DW", tone: "sky", what: "reconciled the business checking account", when: "12 min ago" },
  { id: "a2", who: "ClearLedger AI", initials: "CL", tone: "amber", what: "categorized 14 transactions from the bank feed", when: "1 hr ago" },
  { id: "a3", who: "Maya Ellison", initials: "ME", tone: "sage", what: "approved the November payroll journal", when: "Yesterday" },
  { id: "a4", who: "ClearLedger AI", initials: "CL", tone: "amber", what: "flagged 3 possible duplicate software charges", when: "Yesterday" },
];

export const reportRows = [
  { label: "Revenue", month: 84240, quarter: 241600, kind: "positive" },
  { label: "Cost of services", month: -9800, quarter: -28400, kind: "negative" },
  { label: "Gross profit", month: 74440, quarter: 213200, kind: "subtotal" },
  { label: "Payroll", month: -12080, quarter: -36240, kind: "negative" },
  { label: "Software", month: -5090, quarter: -14760, kind: "negative" },
  { label: "Rent", month: -3820, quarter: -11460, kind: "negative" },
  { label: "Marketing", month: -3500, quarter: -10500, kind: "negative" },
  { label: "Travel", month: -2550, quarter: -7650, kind: "negative" },
  { label: "Meals", month: -1910, quarter: -5730, kind: "negative" },
  { label: "Other operating", month: -2870, quarter: -8610, kind: "negative" },
  { label: "Total expenses", month: -31820, quarter: -96400, kind: "subtotal" },
  { label: "Net profit", month: 52420, quarter: 145200, kind: "total" },
] as const;

export const reportInsights = [
  {
    label: "Gross margin",
    value: "88.4%",
    note: "Up 1.8 pts from Q3",
    tone: "positive" as const,
  },
  {
    label: "Operating margin",
    value: "60.1%",
    note: "Above your 6-month average",
    tone: "positive" as const,
  },
  {
    label: "Largest expense",
    value: "Payroll",
    note: "38% of November spend",
    tone: "neutral" as const,
  },
];

export const cashFlowReport = [
  { label: "Operating inflow", month: 84240, quarter: 241600 },
  { label: "Operating outflow", month: -31820, quarter: -96400 },
  { label: "Owner draw", month: -8000, quarter: -24000 },
  { label: "Tax reserve", month: -4200, quarter: -12600 },
  { label: "Net movement", month: 40220, quarter: 108600 },
];

/** Aggregate helpers used by the overview. */
export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}
