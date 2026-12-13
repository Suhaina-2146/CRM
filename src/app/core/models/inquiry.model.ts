export type InquiryStatus = 'Submitted' | 'Reviewing' | 'Proposal' | 'Active';

export interface CustomerInquiry {
  id: string;
  customerId: string;
  customerName: string;
  subject: string;
  category: 'Upgrade' | 'Additional Seats' | 'Custom Integration' | 'Billing Quote' | 'Renewal';
  status: InquiryStatus;
  estimatedSeats: number;
  message: string;
  createdAt: string;
  updatedAt: string;
}
