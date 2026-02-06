import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Using TDF for simplicity
import { AuthService } from '../../core/services/auth.service';
import { FirestoreService } from '../../core/services/firestore.service';
import { User, Donor } from '../../core/models/user.model';
import { Router } from '@angular/router';
import { switchMap, take, filter } from 'rxjs/operators';
import { of, finalize } from 'rxjs';

import { MaterialModule } from '../../shared/material.module';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  template: `
    <div class="container animate-in">
      <mat-card class="glass-card profile-card">
        <mat-card-header>
          <mat-card-title>Modifier mon Profil</mat-card-title>
          <mat-card-subtitle>Mettez à jour vos informations personnelles</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content *ngIf="user">
          <form #profileForm="ngForm" class="profile-form">
            <!-- Nom -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Nom complet</mat-label>
              <input matInput name="displayName" [(ngModel)]="user.displayName" required>
              <mat-icon matSuffix>person</mat-icon>
            </mat-form-field>

            <!-- MOSIP ID -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Identifiant MOSIP (Matricule)</mat-label>
              <input matInput name="mosipId" [(ngModel)]="user.mosipId" placeholder="Ex: 1234-5678-9012">
              <mat-icon matSuffix>badge</mat-icon>
              <mat-hint>Lien avec votre identité numérique officielle</mat-hint>
            </mat-form-field>

            <!-- Email (Read-only) -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Adresse Email</mat-label>
              <input matInput [value]="user.email" disabled>
              <mat-icon matSuffix>email</mat-icon>
            </mat-form-field>

            <!-- Donor specific fields -->
            <ng-container *ngIf="isDonor(user)">
              <div class="form-row">
                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>Université</mat-label>
                  <mat-select name="university" [(ngModel)]="user.university">
                    <mat-option value="UCB">UCB (Université Catholique de Bukavu)</mat-option>
                    <mat-option value="UOB">UOB (Université Officielle de Bukavu)</mat-option>
                    <mat-option value="UEA">UEA (Université Évangélique en Afrique)</mat-option>
                    <mat-option value="ISTA">ISTA Bukavu</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>Groupe Sanguin</mat-label>
                  <mat-select name="bloodType" [(ngModel)]="user.bloodType">
                    <mat-option [value]="undefined">Inconnu</mat-option>
                    <mat-option value="A+">A+</mat-option>
                    <mat-option value="A-">A-</mat-option>
                    <mat-option value="B+">B+</mat-option>
                    <mat-option value="B-">B-</mat-option>
                    <mat-option value="AB+">AB+</mat-option>
                    <mat-option value="AB-">AB-</mat-option>
                    <mat-option value="O+">O+</mat-option>
                    <mat-option value="O-">O-</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>

              <div class="form-row">
                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>Téléphone</mat-label>
                  <input matInput name="phoneNumber" [(ngModel)]="user.phoneNumber" placeholder="+243...">
                  <mat-icon matSuffix>phone</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>Date de naissance</mat-label>
                  <input matInput [matDatepicker]="picker" name="birthDate" [(ngModel)]="user.birthDate">
                  <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                  <mat-datepicker #picker></mat-datepicker>
                </mat-form-field>
              </div>
            </ng-container>
          </form>

          <div *ngIf="message" class="feedback" [ngClass]="messageType">
             {{ message }}
          </div>
        </mat-card-content>

        <mat-card-actions align="end">
          <button mat-button (click)="cancel()">ANNULER</button>
          <button mat-raised-button color="primary" [disabled]="isSaving" (click)="saveProfile()">
            {{ isSaving ? 'SAUVEGARDE...' : 'ENREGISTRER' }}
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 40px 20px; display: flex; justify-content: center; }
    .profile-card { max-width: 600px; width: 100%; }
    .profile-form { display: flex; flex-direction: column; margin-top: 20px; }
    .full-width { width: 100%; margin-bottom: 15px; }
    .form-row { display: flex; gap: 20px; margin-bottom: 15px; }
    .half-width { flex: 1; }
    .feedback { padding: 10px; margin: 10px 0; border-radius: 4px; text-align: center; }
    .feedback.success { background: #e8f5e9; color: #2e7d32; }
    .feedback.error { background: #ffebee; color: #c62828; }
  `]
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  firestoreService = inject(FirestoreService);
  router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  user: any = null; // Using any for easier handling of union type in form
  birthDateString = '';
  isSaving = false;
  message = '';
  messageType: 'success' | 'error' = 'success';

  ngOnInit() {
    this.authService.user$.pipe(
      filter(s => !s.loading),
      take(1)
    ).subscribe(state => {
      const u = state.profile;
      if (u) {
        this.user = { ...u }; // Clone to avoid direct mutation before save
        if (this.isDonor(this.user)) {
            if (this.user.birthDate) {
                // Format Date for Input
                const d = (this.user.birthDate as any).toDate ? (this.user.birthDate as any).toDate() : new Date(this.user.birthDate);
                this.birthDateString = d.toISOString().split('T')[0];
            } else {
                // Default to a sensible date (e.g. 25 years ago) instead of current 2026
                this.birthDateString = '2000-01-01';
                this.user.birthDate = new Date('2000-01-01');
            }
        }
      } else {
        this.router.navigate(['/auth/login']);
      }
    });
  }

  isDonor(user: User): user is Donor {
    return user.role === 'donor';
  }

  updateDate(val: string) {
      if (val) {
          (this.user as Donor).birthDate = new Date(val);
      }
  }

  saveProfile() {
    if (!this.user || !this.user.uid) {
      console.error('ProfileComponent: No user or UID available for save');
      this.message = 'Erreur d\'identification de session.';
      this.messageType = 'error';
      return;
    }

    this.isSaving = true;
    this.message = '';
    console.log('ProfileComponent: Saving user profile...', this.user.uid);

    // Ensure birthDate is a proper date object if string was used
    if (this.birthDateString) {
      this.user.birthDate = new Date(this.birthDateString);
    }

    this.firestoreService.setDocument('users', this.user.uid, this.user).pipe(
      finalize(() => this.isSaving = false)
    ).subscribe({
      next: () => {
        console.log('ProfileComponent: Profile saved successfully');
        this.message = 'Profil mis à jour avec succès !';
        this.messageType = 'success';
        if (isPlatformBrowser(this.platformId)) {
          setTimeout(() => this.router.navigate(['/donor']), 1500);
        } else {
          this.router.navigate(['/donor']);
        }
      },
      error: (err) => {
        console.error('ProfileComponent: Error saving profile:', err);
        this.message = 'Erreur lors de la sauvegarde. Vérifiez votre connexion.';
        this.messageType = 'error';
      }
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
}
