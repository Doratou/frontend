export type DongTab = 'overview' | 'reports' | 'receipts' | 'expenses';

export interface DongMember {
  id: string;
  name: string;
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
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

export interface ExpenseAttachment {
  id: number;
  name: string;
  mimeType?: string | null;
  fileSizeBytes?: number | null;
  accessUrl?: string | null;
}

export interface Expense {
  id: string;
  title: string;
  description?: string;
  amount: number;
  payerId: string;
  payer: DongMember;
  date: string; // e.g. "۲۸ آبان"
  occurredAt?: string | null;
  createdAt?: string;
  myShare: number;
  category?: string;
  subtitle?: string;
  attachments?: ExpenseAttachment[];
  attachmentIds?: number[];
  participants: ExpenseParticipant[];
  splitMethod: SplitMethod;
  canEdit?: boolean;
  canDelete?: boolean;
  isFrozen?: boolean;
  viewerParticipated?: boolean;
}

export type ExpenseFilter = 'all' | 'my_presence' | 'created_by_me';

export type ReceiptTabFilter =
  'all' | 'approved' | 'rejected' | 'pending' | 'canceled';

export type ReceiptStatus = 'pending' | 'approved' | 'rejected' | 'canceled';

export interface ReceiptWarning {
  code: string;
  message: string;
}

export interface Receipt {
  id: string;
  senderId: string;
  sender: DongMember;
  receiverId: string;
  receiver: DongMember;
  amount: number;
  date: string;
  paidAt?: string;
  time?: string;
  status: ReceiptStatus;
  rawStatus?: 'PENDING' | 'SUCCESS' | 'REJECT' | 'CANCELED';
  imageUrl?: string;
  attachmentMimeType?: string | null;
  attachmentFileName?: string | null;
  trackingCode?: string;
  note?: string;
  canConfirm?: boolean;
  canReject?: boolean;
  canDelete?: boolean;
  isFrozen?: boolean;
  isExternal?: boolean;
  warnings?: ReceiptWarning[];
}

export interface GraphNode {
  id: string;
  name: string;
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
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
  kind?: 'expense_share' | 'confirmed_settlement';
}
