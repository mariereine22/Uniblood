import { Injectable, inject } from '@angular/core';
import { Firestore, collection, query, where, collectionData, orderBy, limit } from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { Donation } from '../models/donation.model';

@Injectable({
  providedIn: 'root'
})
export class CenterService {
  private firestore = inject(Firestore);

  /**
   * Get recent donations at this center
   */
  getRecentDonations(centerId: string): Observable<Donation[]> {
    const donationsRef = collection(this.firestore, 'donations');
    const q = query(
      donationsRef,
      where('centerId', '==', centerId),
      orderBy('date', 'desc'),
      limit(20)
    );
    return collectionData(q, { idField: 'id' }) as Observable<Donation[]>;
  }

  /**
   * Get today's stats for this center
   */
  getCenterStats(centerId: string): Observable<any> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.getRecentDonations(centerId).pipe(
      map(donations => {
        const todayDons = donations.filter(d => {
            const date = (d.date as any).toDate ? (d.date as any).toDate() : new Date(d.date);
            return date >= today;
        });

        return {
          todayCount: todayDons.length,
          weekCount: donations.length, // approximation
          totalDonors: new Set(donations.map(d => d.donorId)).size
        };
      })
    );
  }
}
