export type ComplaintStatus = 'open' | 'in_progress' | 'resolved';
export interface Complaint {
  id: string;
  userId: string;
  subject: string;
  body: string;
  category: 'fare' | 'safety' | 'delay' | 'behaviour' | 'other';
  status: ComplaintStatus;
  createdAt: string;
  history: { status: ComplaintStatus; at: string; note: string }[];
}
