export interface Donation {
  id: string;
  donorId: string;
  date: Date;
  centerId: string;
  amountMl: number;
  status: 'pending' | 'verified' | 'rejected';
  rejectionReason?: string;
  qrCode?: string; // URL or content of the QR code
}
