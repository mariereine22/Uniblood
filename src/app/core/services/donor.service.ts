import { Injectable, inject } from '@angular/core';
import { Firestore, collection, query, where, collectionData, doc, updateDoc, orderBy } from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { Donation } from '../models/donation.model';
import { Donor } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class DonorService {
  private firestore = inject(Firestore);

  /**
   * Get donation history for a specific donor
   */
  getDonationHistory(donorId: string): Observable<Donation[]> {
    const donationsRef = collection(this.firestore, 'donations');
    const q = query(
      donationsRef, 
      where('donorId', '==', donorId),
      orderBy('date', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Donation[]>;
  }

  /**
   * Update donor personal info
   */
  updateProfile(donorId: string, data: Partial<Donor>): Promise<void> {
    const donorRef = doc(this.firestore, `users/${donorId}`);
    return updateDoc(donorRef, data);
  }

  /**
   * Calculate donor stats from donation history
   */
  getDonorStats(donorId: string): Observable<{
    totalCount: number;
    totalVolume: number;
    lastDonationDate: Date | null;
    isEligible: boolean;
  }> {
    return this.getDonationHistory(donorId).pipe(
      map(donations => {
        const totalCount = donations.length;
        const totalVolume = donations.reduce((sum, d) => sum + d.amountMl, 0);
        const lastDonation = donations.length > 0 ? donations[0].date : null;
        
        // Simple eligibility rule: at least 3 months since last donation
        let isEligible = true;
        if (lastDonation) {
           const lastDate = lastDonation instanceof Date ? lastDonation : (lastDonation as any).toDate();
           const threeMonthsAgo = new Date();
           threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
           isEligible = lastDate < threeMonthsAgo;
        }

        return {
          totalCount,
          totalVolume,
          lastDonationDate: lastDonation instanceof Date ? lastDonation : (lastDonation as any)?.toDate() || null,
          isEligible
        };
      })
    );
  }
}
