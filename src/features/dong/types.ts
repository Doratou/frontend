export type DongTab = 'overview' | 'reports' | 'receipts' | 'expenses';

export interface DongMember {
  id: string;
  name: string;
  avatarUrl?: string;
  isCurrentUser?: boolean;
  isFormerMember?: boolean;
  balance: number; // positive = creditor (طلبکار), negative = debtor (بدهکار)
  phone?: string;
  cardNumber?: string;
}

export interface SettlementSuggestion {
  id: string;
  fromMember: DongMember;
  toMember: DongMember;
  amount: number;
}

export type SplitMethod = 'equal' | 'percentage' | 'amount' | 'weight';

export interface ExpenseParticipant {
  memberId: string;
  share: number;
  percentage?: number;
  weight?: number;
}

export interface Expense {
  id: string;
  title: string;
  description?: string;
  amount: number;
  payerId: string;
  payer: DongMember;
  date: string; // e.g. "۲۸ آبان"
  myShare: number;
  category?: string;
  subtitle?: string;
  attachments?: string[];
  participants: ExpenseParticipant[];
  splitMethod: SplitMethod;
}

export type ReceiptStatus = 'pending' | 'approved' | 'rejected';

export interface Receipt {
  id: string;
  senderId: string;
  sender: DongMember;
  receiverId: string;
  receiver: DongMember;
  amount: number;
  date: string;
  time?: string;
  status: ReceiptStatus;
  imageUrl?: string;
  trackingCode?: string;
  note?: string;
}

export interface GraphNode {
  id: string;
  name: string;
  x: number;
  y: number;
  balance: number;
  isCurrentUser?: boolean;
  isFormerMember?: boolean;
}

export interface GraphLink {
  id: string;
  from: string;
  to: string;
  amount: number;
  isMyPayment?: boolean;
}
