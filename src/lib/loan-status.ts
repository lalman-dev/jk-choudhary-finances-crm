import type { loanStatuses } from "@/db/schema";

export type LoanStatus = (typeof loanStatuses)[number];

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  draft: "Draft",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
  disbursed: "Disbursed",
  active: "Active",
  overdue: "Overdue",
  completed: "Completed",
  closed: "Closed",
  restructured: "Restructured",
};
