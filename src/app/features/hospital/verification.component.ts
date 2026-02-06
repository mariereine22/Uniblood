import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { FirestoreService } from '../../core/services/firestore.service';
import { User } from '../../core/models/user.model';
import { Donation } from '../../core/models/donation.model';
import { of, delay } from 'rxjs';

@Component({
  selector: 'app-verification',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  template: `
    <div class="container animate-in">
      <mat-card class="glass-card scanner-card" *ngIf="!result">
        <mat-card-header>
          <mat-card-title>Scanner un Pass Donneur</mat-card-title>
          <mat-card-subtitle>Interface Hôpital / Vérification</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <div class="scanner-box">
             <div class="scann-overlay">
                <div class="line"></div>
             </div>
             <mat-icon class="camera-icon">photo_camera</mat-icon>
             <p>Dirigez la caméra vers le QR Code du donneur</p>
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Entrer ID manuellement</mat-label>
            <input matInput [(ngModel)]="manualId" placeholder="Ex: UCB-789">
            <button mat-icon-button matSuffix (click)="simulateScan(manualId)">
              <mat-icon>check_circle</mat-icon>
            </button>
          </mat-form-field>
          
          <button mat-raised-button color="primary" class="full-width" (click)="simulateScan()" [disabled]="verifying">
            {{ verifying ? 'VÉRIFICATION...' : 'SIMULER SCAN' }}
          </button>
        </mat-card-content>
      </mat-card>

      <!-- RESULT SCREEN -->
      <mat-card class="glass-card result-card" *ngIf="result" [class.valid]="result.valid" [class.invalid]="!result.valid">
        <mat-card-header>
          <mat-icon mat-card-avatar>{{ result.valid ? 'check_circle' : 'cancel' }}</mat-icon>
          <mat-card-title>{{ result.valid ? 'Pass Valide' : 'Pass Invalide' }}</mat-card-title>
          <mat-card-subtitle>Résultat de la vérification numérique</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
           <div class="user-info" *ngIf="result.user">
              <h3>{{ result.user.displayName }}</h3>
              <p><strong>MOSIP ID:</strong> {{ result.user.mosipId }}</p>
              <p><strong>Dernier Don:</strong> {{ result.lastDonation | date:'mediumDate' }}</p>
              <p><strong>Centre Émetteur:</strong> {{ result.center }}</p>
           </div>
           
           <div class="status-box">
              <h2 [class.success]="result.valid">{{ result.message }}</h2>
              <p *ngIf="result.valid" class="advantage">🎁 AVANTAGE ACCORDÉ</p>
           </div>
        </mat-card-content>

        <mat-card-actions align="end">
          <button mat-flat-button color="accent" (click)="result = null">NOUVEAU SCAN</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 40px 20px; display: flex; justify-content: center; }
    .scanner-card, .result-card { max-width: 450px; width: 100%; text-align: center; }
    
    .scanner-box { 
      height: 300px; background: #222; border-radius: 12px; margin-bottom: 25px; 
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: rgba(255,255,255,0.6); position: relative; overflow: hidden;
    }
    .camera-icon { font-size: 3rem; width: 3rem; height: 3rem; margin-bottom: 10px; }
    
    .scann-overlay { position: absolute; inset: 20px; border: 2px solid rgba(255,255,255,0.2); border-radius: 8px; }
    .line { 
      width: 100%; height: 2px; background: var(--primary-color); position: absolute; top:0;
      animation: scan 2s infinite linear; box-shadow: 0 0 10px var(--primary-color);
    }

    @keyframes scan { from { top: 0; } to { top: 100%; } }
    
    .full-width { width: 100%; margin-bottom: 15px; }

    .result-card.valid { border-top: 8px solid #4caf50; }
    .result-card.invalid { border-top: 8px solid #f44336; }
    
    .user-info { margin: 20px 0; text-align: left; background: rgba(0,0,0,0.03); padding: 15px; border-radius: 8px; }
    .status-box { margin: 20px 0; }
    .success { color: #2e7d32; }
    .advantage { font-weight: bold; font-size: 1.2rem; color: #1565c0; animation: pulse 1s infinite alternate; }

    @keyframes pulse { from { transform: scale(1); } to { transform: scale(1.05); } }
  `]
})
export class VerificationComponent {
  manualId = '';
  verifying = false;
  result: any = null;
  
  simulateScan(id?: string) {
    this.verifying = true;
    
    // Simulate API call to verify credential
    of({
      valid: true,
      user: { displayName: 'John Doe', mosipId: id || 'UCB-552' },
      lastDonation: new Date(),
      center: 'Centre de Transfusion UCB',
      message: 'Avantage accordé'
    }).pipe(delay(1500)).subscribe(res => {
      this.result = res;
      this.verifying = false;
    });
  }
}
