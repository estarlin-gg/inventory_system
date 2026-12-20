export interface DayAnalytics {
  date: string;
  totalSales: number;
  totalPay: number;
}

export interface WeekAnalytics {
  date: string;
  totalSales: number;
  totalPay: number;
}

export interface MonthAnalytics {
  date: string;
  totalSales: number;
  totalPay: number;
}

export interface YearAnalytics {
  year: number;
  month: number;
  totalSales: number;
  totalPay: number;
}

export type Period = "day" | "week" | "month" | "year";
export type Mode = "period" | "yearly" | "range" | "monthly";

export interface Range {
  startDate: Date;
  endDate: Date;
}

export interface AnalyticsFilters {
  period: Period;
  mode: Mode;
  month: number;
  year: number;
  range?: Range;
}

export interface ProductAnalytics {
  id: number;
  product_name: string;
  units: number;
  total: number;
  image?: string;
}

export interface ProductFinancial {
  id: number;
  product_name: string;
  cost: number;
  price: number;
  discount: number;
  units: number;
  totalRevenue: number;
  totalCost: number;
  profit: number;
  profitMargin: number;
}

export interface FullAnalyticsResponse {
  day: DayAnalytics[];
  week: WeekAnalytics[];
  month: MonthAnalytics[];
  year: YearAnalytics[];
}

