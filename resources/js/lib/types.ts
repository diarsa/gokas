export type TransactionType = 'in' | 'out' | 'transfer';

export interface Account {
    id: number;
    name: string;
    description: string | null;
    opening_balance: number;
}

export interface AccountBalance extends Account {
    balance: number;
}

export interface Category {
    id: number;
    name: string;
    type: 'in' | 'out';
}

export interface Transaction {
    id: number;
    type: TransactionType;
    account_id: number;
    to_account_id: number | null;
    category_id: number | null;
    amount: number;
    transacted_on: string;
    description: string | null;
    account?: Account;
    to_account?: Account;
    category?: Category;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: { url: string | null; label: string; page?: number; active: boolean }[];
}
