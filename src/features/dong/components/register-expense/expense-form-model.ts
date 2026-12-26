import type { DongMember, ExpenseAttachment, SplitMethod } from '../../types';
import type { PendingFile } from './expense-split-utils';

export interface ExpenseBasicsModel {
  title: string;
  description: string;
  totalAmount: string;
  numTotal: number;
  date: string | null;
  titleError?: string;
  amountError?: string;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onTotalAmountChange: (value: string) => void;
  onDateChange: (value: string | null) => void;
}

export interface ExpenseFormModel {
  basics: ExpenseBasicsModel;
  isEditMode: boolean;
  isSubmitting: boolean;
  members: DongMember[];
  payerId: string;
  selectedMemberIds: string[];
  selectedMemberSet: Set<string>;
  splitMethod: SplitMethod;
  percentages: Record<string, number>;
  percentDrafts: Record<string, string>;
  weights: Record<string, number>;
  customAmounts: Record<string, number>;
  totalPercentage: number;
  remainingPercentage: number;
  totalWeight: number;
  splitAmounts: ReadonlyMap<string, number>;
  totalAllocatedAmount: number;
  isComplete: boolean;
  existingAttachments?: ExpenseAttachment[];
  files: PendingFile[];
  onToggleMember: (id: string) => void;
  onToggleAll: () => void;
  onSplitMethodChange: (method: SplitMethod) => void;
  onFillRemainingPercentage: () => void;
  onDistributeEqualPercentages: () => void;
  onClearPercentages: () => void;
  onChangePercentDraft: (memberId: string, value: string | null) => void;
  onChangePercent: (memberId: string, value: number) => void;
  onChangeWeight: (memberId: string, value: number) => void;
  onChangeCustomAmount: (memberId: string, value: number) => void;
  onAddFiles: (files: FileList | null) => void;
  onRemoveFile: (index: number) => void;
  onRemoveExistingAttachment?: (id: number) => void;
}
