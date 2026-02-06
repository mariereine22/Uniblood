import { provideFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, getFirestore } from '@angular/fire/firestore';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirebaseApp, initializeApp, getApps, getApp } from '@angular/fire/app';
import { environment } from '../../../environments/environment';

export const firebaseProviders = [
  provideFirebaseApp(() => getApps().length === 0 ? initializeApp(environment.firebaseConfig) : getApp()),
  provideAuth(() => getAuth()),
  provideFirestore(() => {
    const app = getApps().length === 0 ? initializeApp(environment.firebaseConfig) : getApp();
    try {
      return initializeFirestore(app, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      });
    } catch (e) {
      console.warn('Firestore: initialization already done, fallback to getFirestore()');
      return getFirestore(app);
    }
  })
];
