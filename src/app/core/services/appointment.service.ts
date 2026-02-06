import { Injectable, inject } from '@angular/core';
import { Firestore, collection, query, where, collectionData, doc, addDoc, updateDoc, orderBy, limit } from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { Appointment } from '../models/appointment.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private firestore = inject(Firestore);

  /**
   * Get all scheduled appointments for a donor
   */
  getDonorAppointments(donorId: string): Observable<Appointment[]> {
    const appointmentsRef = collection(this.firestore, 'appointments');
    const q = query(
      appointmentsRef,
      where('donorId', '==', donorId),
      orderBy('date', 'asc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Appointment[]>;
  }

  /**
   * Get the next upcoming appointment for a donor
   */
  getNextAppointment(donorId: string): Observable<Appointment | null> {
    const appointmentsRef = collection(this.firestore, 'appointments');
    const now = new Date();
    const q = query(
      appointmentsRef,
      where('donorId', '==', donorId),
      where('status', '==', 'scheduled'),
      where('date', '>=', now),
      orderBy('date', 'asc'),
      limit(1)
    );
    return collectionData(q, { idField: 'id' }).pipe(
      map(apts => apts.length > 0 ? apts[0] as Appointment : null)
    );
  }

  /**
   * Book a new appointment
   */
  bookAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<any> {
    const appointmentsRef = collection(this.firestore, 'appointments');
    return addDoc(appointmentsRef, {
      ...appointment,
      status: 'scheduled',
      createdAt: new Date()
    });
  }

  /**
   * Cancel an appointment
   */
  cancelAppointment(appointmentId: string): Promise<void> {
    const aptRef = doc(this.firestore, `appointments/${appointmentId}`);
    return updateDoc(aptRef, { status: 'cancelled' });
  }

  /**
   * Get available centers (mocked for now, but ready for Firestore)
   */
  getAvailableCenters(): Observable<string[]> {
    // This could also come from a 'centers' collection in Firestore
    return collectionData(collection(this.firestore, 'centers')).pipe(
      map(centers => centers.map(c => (c as any).name || 'Unknown Center')),
      // Fallback if collection is empty
      map(names => names.length > 0 ? names : ['Centre de Transfusion UCB', 'Cliniques Universitaires UOB', 'Hôpital Provincial'])
    );
  }
}
