import { Injectable, inject } from '@angular/core';
import { Firestore, collection, query, where, collectionData, orderBy, limit, addDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HospitalService {
  private firestore = inject(Firestore);

  /**
   * Log a verification scan
   */
  logScan(hospitalId: string, donorId: string, isValid: boolean): Promise<any> {
    const scansRef = collection(this.firestore, 'verifications');
    return addDoc(scansRef, {
      hospitalId,
      donorId,
      isValid,
      date: new Date()
    });
  }

  /**
   * Get recent scans for this hospital
   */
  getRecentScans(hospitalId: string): Observable<any[]> {
    const scansRef = collection(this.firestore, 'verifications');
    const q = query(
      scansRef,
      where('hospitalId', '==', hospitalId),
      orderBy('date', 'desc'),
      limit(20)
    );
    return collectionData(q, { idField: 'id' });
  }
}
