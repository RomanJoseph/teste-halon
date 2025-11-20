// API Types for Halon Financial System

export type Direction = "IN" | "OUT";

export type TitleStatus = "pending" | "partial" | "paid" | "cancelled" | "overdue";

export type InstallmentStatus = "pending" | "partial" | "paid" | "overdue";

export type PaymentStatus = "registered" | "conciled" | "voided";

export type CategoryType = "in" | "out" | "both";

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface BankAccount {
  id: string;
  bank_name: string;
  bank_code: string;
  branch_number: string;
  account_number: string;
  created_at: string;
  updated_at: string;
}

export interface Title {
  id: string;
  direction: Direction;
  status: TitleStatus;
  total_value: number;
  issue_date: string;
  due_date: string;
  paid_at?: string;
  category_id?: string;
  supplier_id?: string;
  payment_method_id?: string;
  bank_account_id?: string;
  description?: string;
  observation?: string;
  created_at: string;
  updated_at: string;
  category?: Category;
  supplier?: Supplier;
  payment_method?: PaymentMethod;
  bank_account?: BankAccount;
}

export interface TitleInstallment {
  id: string;
  title_id: string;
  value: number;
  paid_value: number;
  status: InstallmentStatus;
  due_date: string;
  paid_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  title_installment_id: string;
  value: number;
  sender_bank_account_id: string;
  receiver_bank_account_id: string;
  payment_method_id: string;
  paid_at: string;
  note?: string;
  status: PaymentStatus;
  conciled_at?: string;
  conciled_by?: string;
  created_at: string;
  updated_at: string;
  sender_bank_account?: BankAccount;
  receiver_bank_account?: BankAccount;
  payment_method?: PaymentMethod;
}

export interface Document {
  id: string;
  title_installment_id: string;
  original_name: string;
  mime_type: string;
  size: number;
  file_path: string;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  result: T[];
  total: number;
  total_page: number;
}

export interface AnalyticsOverview {
  to_receive_pending: number;
  to_pay_pending: number;
  overdue_total: number;
  overdue_count: number;
  paid_this_month_in: number;
  paid_this_month_out: number;
}

export interface CashflowPoint {
  month: string; // YYYY-MM
  to_receive: number;
  to_pay: number;
}

export interface RecentPaymentSummary {
  id: string;
  value: number;
  status: PaymentStatus;
  paid_at: string;
  title_installment_id: string;
  title_description?: string;
  direction: Direction;
}

export interface DashboardFilters {
  months: number;
  direction?: Direction | "";
}

export interface DistributionEntry {
  name: string;
  total: number;
  count: number;
}

export interface ProjectionPoint {
  month: string;
  to_receive: number;
  to_pay: number;
  net: number;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    name: string;
    login: string;
  };
}

export interface CreateTitleRequest {
  direction: Direction;
  total_value: number;
  issue_date: string;
  due_date: string;
  category_id?: string;
  supplier_id?: string;
  payment_method_id?: string;
  bank_account_id?: string;
  description?: string;
  observation?: string;
  installments?: Array<{
    due_date: string;
    value: number;
  }>;
}
