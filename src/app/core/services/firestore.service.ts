import { Injectable, inject, PLATFORM_ID, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Firestore, doc, docData, collection, collectionData, query, where, DocumentReference, setDoc, getDoc } from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';
import { take } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class FirestoreService {
  private firestore: Firestore = inject(Firestore);
  private platformId = inject(PLATFORM_ID);
  private injector = inject(EnvironmentInjector);

  constructor() {}

  getDocument<T>(collectionName: string, id: string): Observable<T | undefined> {
    const docRef = doc(this.firestore, `${collectionName}/${id}`);
    const data$ = runInInjectionContext(this.injector, () => docData(docRef, { idField: 'id' })) as Observable<T | undefined>;
    return isPlatformBrowser(this.platformId) ? data$ : data$.pipe(take(1));
  }

  getDocumentOnce<T>(collectionName: string, id: string): Observable<T | undefined> {
    const docRef = doc(this.firestore, `${collectionName}/${id}`);
    return from(getDoc(docRef).then(snap => {
      if (snap.exists()) {
        const data = snap.data();
        return { ...data, id: snap.id } as T;
      }
      return undefined;
    }).catch(err => {
      console.warn('Firestore fallback: checking cache due to error', err);
      // Fallback or rethrow if truly offline and not in cache
      throw err;
    }));
  }

  getCollection<T>(collectionName: string): Observable<T[]> {
    const colRef = collection(this.firestore, collectionName);
    return runInInjectionContext(this.injector, () => collectionData(colRef, { idField: 'id' })) as Observable<T[]>;
  }

  setDocument(collectionName: string, id: string, data: any): Observable<void> {
    const docRef = doc(this.firestore, `${collectionName}/${id}`);
    return from(setDoc(docRef, data, { merge: true }));
  }

  getDocumentsByQuery<T>(collectionName: string, field: string, value: any): Observable<T[]> {
    const colRef = collection(this.firestore, collectionName);
    const q = query(colRef, where(field, '==', value));
    return runInInjectionContext(this.injector, () => collectionData(q, { idField: 'id' })) as Observable<T[]>;
  }
}
