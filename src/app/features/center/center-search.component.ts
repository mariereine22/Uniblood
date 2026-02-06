import { Component, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { FirestoreService } from '../../core/services/firestore.service';
import { User } from '../../core/models/user.model';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-donation-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  template: `
    <h2 mat-dialog-title>Enregistrer un Don</h2>
    <mat-dialog-content>
      <p>Enregistrement du don pour <strong>{{ data.user.displayName }}</strong></p>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Volume de sang (ml)</mat-label>
        <input matInput type="number" [(ngModel)]="volumeMl" placeholder="Ex: 450">
      </mat-form-field>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Note additionnelle</mat-label>
        <textarea matInput [(ngModel)]="note"></textarea>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>ANNULER</button>
      <button mat-raised-button color="primary" [mat-dialog-close]="{ volume: volumeMl, note: note }">ENREGISTRER</button>
    </mat-dialog-actions>
  `,
  styles: [`.full-width { width: 100%; }`]
})
export class DonationDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: { user: User }) {}
  volumeMl = 450;
  note = '';
}

@Component({
  selector: 'app-center-search',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  template: `
    <div class="container animate-in">
      <mat-card class="glass-card">
        <mat-card-header>
          <div mat-card-avatar class="header-icon"><mat-icon>local_hospital</mat-icon></div>
          <mat-card-title>Rechercher un Donneur</mat-card-title>
          <mat-card-subtitle>Interface Centre Universitaire (Don de Sang)</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <div class="search-box">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email, Nom ou MOSIP ID</mat-label>
              <input matInput [(ngModel)]="searchQuery" (keyup.enter)="search()" placeholder="Chercher un étudiant...">
              <mat-icon matPrefix>search</mat-icon>
              <button mat-icon-button matSuffix (click)="search()">
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </mat-form-field>
          </div>

          <div class="loading-overlay" *ngIf="loading">
             <mat-spinner diameter="40"></mat-spinner>
          </div>

          <div *ngIf="results$ | async as results" class="results-container">
            <mat-divider></mat-divider>
            <mat-list>
              <mat-list-item *ngFor="let user of results" class="user-item">
                <mat-icon matListItemIcon>account_circle</mat-icon>
                <div matListItemTitle class="user-name">{{ user.displayName }}</div>
                <div matListItemLine class="user-meta">
                  <span class="mosip-chip">{{ user.mosipId || 'ID MOSIP MANQUANT' }}</span>
                  <span class="email-text">{{ user.email }}</span>
                </div>
                <div matListItemLine class="user-university">{{ user.university }}</div>
                
                <button mat-flat-button color="primary" matSecondaryAction (click)="openDonationDialog(user)">
                  <mat-icon>add_circle</mat-icon> ENREGISTRER DON
                </button>
              </mat-list-item>
            </mat-list>
            
            <div *ngIf="results.length === 0 && !loading && searchQuery" class="no-results">
              <mat-icon>person_off</mat-icon>
              <p>Aucun donneur trouvé pour "{{ searchQuery }}"</p>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 40px 20px; max-width: 900px; margin: 0 auto; }
    .search-box { margin-bottom: 20px; }
    .full-width { width: 100%; }
    .header-icon { background: var(--primary-color); color: white; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
    
    .loading-overlay { display: flex; justify-content: center; padding: 20px; }
    
    .user-item { height: 80px !important; margin-bottom: 5px; }
    .user-name { font-weight: bold; font-size: 1.1rem; }
    .user-meta { display: flex; gap: 10px; align-items: center; margin-top: 4px; }
    .mosip-chip { background: #e3f2fd; color: #1565c0; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: bold; }
    .email-text { font-size: 0.8rem; color: gray; }
    .user-university { font-style: italic; font-size: 0.8rem; color: var(--primary-color); }

    .no-results { text-align: center; padding: 50px 0; color: #999; }
    .no-results mat-icon { font-size: 3rem; width: 3rem; height: 3rem; opacity: 0.2; }
  `]
})
export class CenterSearchComponent {
  searchQuery = '';
  loading = false;
  results$: Observable<User[]> = of([]);
  
  private firestore = inject(FirestoreService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  search() {
    if (!this.searchQuery.trim()) return;
    this.loading = true;
    
    this.results$ = this.firestore.getCollection<User>('users').pipe(
      map(users => users.filter(u => 
        u.role === 'donor' && (
          u.email.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          u.displayName?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          u.mosipId?.toLowerCase().includes(this.searchQuery.toLowerCase())
        )
      )),
      catchError(() => of([])),
      map(res => {
        this.loading = false;
        return res;
      })
    );
  }

  openDonationDialog(user: User) {
    const dialogRef = this.dialog.open(DonationDialog, {
      width: '400px',
      data: { user }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.registerDonation(user, result.volume, result.note);
      }
    });
  }

  registerDonation(user: User, volume: number, note: string) {
    const donation: any = {
      donorUid: user.uid,
      donorName: user.displayName,
      date: new Date(),
      amountMl: volume,
      note: note,
      status: 'completed',
      type: 'blood',
      centerId: 'Centre Universitaire Bukavu'
    };
    
    this.firestore.setDocument('donations', `${user.uid}_${Date.now()}`, donation).subscribe(() => {
      this.snackBar.open('Don enregistré ! Credential en cours de génération...', 'OK', { duration: 5000 });
    });
  }
}
