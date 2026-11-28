export type Currency = 'UZS' | 'RUB' | 'USD' | 'EUR';
export type TxType = 'income' | 'expense';
export type Lang = 'ru' | 'en';
export type Theme = 'auto' | 'light' | 'dark';

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  currency: Currency;
  category: string;
  date: string; // YYYY-MM-DD
  counterparty?: string;
  note?: string;
}

export interface LoanPayment { id: string; amount: number; date: string }
export interface Loan {
  id: string;
  lender: string;
  amount: number;
  currency: Currency;
  date: string; // YYYY-MM-DD
  dueDate?: string;
  note?: string;
  payments: LoanPayment[];
}

export interface Settings {
  lang: Lang;
  currency: Currency;
  theme: Theme;
}

export type Rates = Record<Currency, number>; // units per 1 USD

export const CURRENCIES: Currency[] = ['UZS', 'RUB', 'USD', 'EUR'];

export const INCOME_CATEGORIES = ['sales', 'services', 'interest', 'other_income'] as const;
export const EXPENSE_CATEGORIES = ['rent', 'salary', 'taxes', 'goods', 'marketing', 'utilities', 'transport', 'other_expense'] as const;
