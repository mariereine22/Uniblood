import { Injectable, inject } from '@angular/core';
import { Firestore, collection, query, where, collectionData, doc, deleteDoc, setDoc, getCountFromServer } from '@angular/fire/firestore';
import { Observable, combineLatest, map, from } from 'rxjs';
import { User, Donor } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private firestore = inject(Firestore);

  /**
   * Get all registered donors
   */
  getAllDonors(): Observable<Donor[]> {
    const usersRef = collection(this.firestore, 'users');
    const q = query(usersRef, where('role', '==', 'donor'));
    return collectionData(q, { idField: 'uid' }) as Observable<Donor[]>;
  }

  /**
   * Get all users (including agents and admins)
   */
  getAllUsers(): Observable<User[]> {
    const usersRef = collection(this.firestore, 'users');
    return collectionData(usersRef, { idField: 'uid' }) as Observable<User[]>;
  }

  /**
   * Get entities (centers or hospitals)
   */
  getEntities(type: 'centers' | 'hospitals'): Observable<any[]> {
    const colRef = collection(this.firestore, type);
    return collectionData(colRef, { idField: 'id' });
  }

  /**
   * Add or update an entity
   */
  saveEntity(type: 'centers' | 'hospitals', id: string, data: any): Promise<void> {
    const docRef = doc(this.firestore, `${type}/${id || (Math.random().toString(36).substring(7))}`);
    return setDoc(docRef, data, { merge: true });
  }

  /**
   * Delete an entity
   */
  deleteEntity(type: 'centers' | 'hospitals', id: string): Promise<void> {
    const docRef = doc(this.firestore, `${type}/${id}`);
    return deleteDoc(docRef);
  }

  /**
   * Get aggregated stats for the dashboard
   */
  getDashboardStats(): Observable<any> {
    const donorsCount$ = from(getCountFromServer(query(collection(this.firestore, 'users'), where('role', '==', 'donor')))).pipe(map(s => s.data().count));
    const donationsCount$ = from(getCountFromServer(collection(this.firestore, 'donations'))).pipe(map(s => s.data().count));
    const centersCount$ = from(getCountFromServer(collection(this.firestore, 'centers'))).pipe(map(s => s.data().count));
    const hospitalsCount$ = from(getCountFromServer(collection(this.firestore, 'hospitals'))).pipe(map(s => s.data().count));

    return combineLatest([donorsCount$, donationsCount$, centersCount$, hospitalsCount$]).pipe(
      map(([donors, donations, centers, hospitals]) => ({
        donors,
        donations,
        centers,
        hospitals
      }))
    );
  }
}
