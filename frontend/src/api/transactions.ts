import { api } from './client';
import type { CurrencyCode, Page, Transaction, TransactionType } from '@/types';

export interface TransactionFilters {
  event_name?: string;
  account_id?: number;
  type?: TransactionType;
  category_id?: number;
  currency?: CurrencyCode;
  date_from?: string;
  date_to?: string;
  search?: string;
  include_voided?: boolean;
  limit?: number;
  offset?: number;
}

export interface TransactionPayload {
  event_name?: string | null;
  reimbursed?: boolean;
  type: 'income' | 'expense';
  account_id: number;
  amount_minor: number;
  transaction_date: string;
  description: string;
  category_id?: number | null;
  note?: string | null;
  fx_rate?: string | null;
  budget_months?: number;
  budget_start_month?: string | null;
}

export interface TransferPayload {
  from_account_id: number;
  to_account_id: number;
  amount_minor: number;
  dest_amount_minor?: number | null;
  transaction_date: string;
  description?: string | null;
  note?: string | null;
  fee_minor?: number;
}

export interface TransactionEntryOptions {
  type: 'expense' | 'income';
  currencies: {
    currency: CurrencyCode;
    usage_count: number;
    accounts: { account_id: number; usage_count: number }[];
  }[];
}

export const transactionsApi = {
  entryOptions: (type: 'expense' | 'income') =>
    api.get<TransactionEntryOptions>('/transactions/entry-options', { type }),
  list: (filters: TransactionFilters = {}) =>
    api.get<Page<Transaction>>('/transactions', filters as Record<string, unknown>),
  get: (id: number) => api.get<Transaction>(`/transactions/${id}`),
  create: (payload: TransactionPayload) => api.post<Transaction>('/transactions', payload),
  update: (id: number, payload: Partial<TransactionPayload>) =>
    api.patch<Transaction>(`/transactions/${id}`, payload),
  setBudgetAllocation: (id: number, payload: { months: number; start_month: string | null }) =>
    api.put<Transaction>(`/transactions/${id}/budget-allocation`, payload),
  void: (id: number) => api.post<Transaction>(`/transactions/${id}/void`),
  transfer: (payload: TransferPayload) => api.post<Transaction>('/transfers', payload),
};
