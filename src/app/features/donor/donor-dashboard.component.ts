import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { QrService } from '../../core/services/qr.service';
import { DonorService } from '../../core/services/donor.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { User, Donor } from '../../core/models/user.model';
import { Donation } from '../../core/models/donation.model';
import { Appointment } from '../../core/models/appointment.model';
import { Observable, of, combineLatest } from 'rxjs';
import { RouterModule } from '@angular/router';
import { switchMap, map, startWith, take, tap } from 'rxjs/operators';

import { MaterialModule } from '../../shared/material.module';

@Component({
  selector: 'app-donor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MaterialModule],
  template: `
    <div class="container animate-in" *ngIf="vm$ | async as vm">
      <header class="dashboard-header">
        <div class="header-main">
          <h1>Bonjour, <span class="text-gradient">{{ vm.user.displayName || 'Étudiant' }}</span></h1>
          <p class="subtitle">{{ vm.user.university || 'Université de Bukavu' }} | MOSIP: {{ vm.user.mosipId || 'Non lié' }}</p>
        </div>
        <div class="quick-actions">
           <button mat-flat-button color="primary" (click)="activeTab = 2">
             <mat-icon>qr_code</mat-icon> MON QR CODE
           </button>
           <button mat-stroked-button color="primary" (click)="activeTab = 1">
             <mat-icon>history</mat-icon> MES DONS
           </button>
        </div>
      </header>
      
      <mat-tab-group dynamicHeight color="primary" [selectedIndex]="activeTab" (selectedIndexChange)="activeTab = $event">
        <!-- ONGLET PROFIL -->
        <mat-tab label="Mon Profil">
          <div class="tab-content profile-tab">
            <mat-card class="glass-card profile-card">
              <mat-card-content>
                <div class="profile-layout">
                  <div class="avatar-section">
                    <div class="avatar-circle giant">
                      {{ (vm.user.displayName || 'U').charAt(0) }}
                    </div>
                    <mat-chip-listbox>
                      <mat-chip [style.background-color]="vm.stats.isEligible ? '#e8f5e9' : '#ffebee'">
                        {{ vm.stats.isEligible ? 'Éligible' : 'Non éligible' }}
                      </mat-chip>
                    </mat-chip-listbox>
                  </div>
                  <div class="info-section">
                    <h2>{{ vm.user.displayName }}</h2>
                    <p class="email-text">{{ vm.user.email }}</p>
                    <mat-divider></mat-divider>
                    <div class="detail-grid">
                      <div class="detail-item"><small>MOSIP ID</small> <span>{{ vm.user.mosipId || 'ID-PENDING' }}</span></div>
                      <div class="detail-item"><small>Université</small> <span>{{ vm.user.university || 'Externat' }}</span></div>
                      <div class="detail-item"><small>Groupe Sanguin</small> <span class="blood">{{ $any(vm.user).bloodType || 'A+' }}</span></div>
                      <div class="detail-item"><small>Téléphone</small> <span>{{ $any(vm.user).phoneNumber || '+243 ...' }}</span></div>
                    </div>
                  </div>
                </div>
              </mat-card-content>
              <mat-card-actions align="end">
                <button mat-button color="primary" routerLink="/profile">MODIFIER PROFIL</button>
                <button mat-button color="warn" (click)="authService.logout()">DÉCONNEXION</button>
              </mat-card-actions>
            </mat-card>

            <div class="side-column">
              <mat-card class="glass-card stats-card">
                <mat-card-content>
                  <div class="stat-row">
                    <div class="stat-box">
                      <span class="val">{{ vm.stats.totalCount }}</span>
                      <small>Dons</small>
                    </div>
                    <mat-divider vertical></mat-divider>
                    <div class="stat-box">
                      <span class="val">{{ vm.stats.totalVolume }}ml</span>
                      <small>Volume</small>
                    </div>
                  </div>
                </mat-card-content>
              </mat-card>

              <mat-card class="glass-card apt-card" *ngIf="vm.nextAppointment">
                <mat-card-header><mat-card-title>Prochain RDV</mat-card-title></mat-card-header>
                <mat-card-content>
                   <p><strong>{{ vm.nextAppointment.date | date:'fullDate' }}</strong></p>
                   <p class="location">{{ vm.nextAppointment.location }}</p>
                </mat-card-content>
              </mat-card>
            </div>
          </div>
        </mat-tab>

        <!-- ONGLET HISTORIQUE -->
        <mat-tab label="Mes Dons">
          <div class="tab-content">
            <mat-card class="glass-card table-card">
              <mat-card-header><mat-card-title>Historique des Dons</mat-card-title></mat-card-header>
              <mat-card-content>
                <table mat-table [dataSource]="vm.donations" class="full-width-table" *ngIf="vm.donations.length > 0; else noDonations">
                  <ng-container matColumnDef="date">
                    <th mat-header-cell *matHeaderCellDef> Date </th>
                    <td mat-cell *matCellDef="let d"> {{ d.date | date:'mediumDate' }} </td>
                  </ng-container>
                  <ng-container matColumnDef="center">
                    <th mat-header-cell *matHeaderCellDef> Centre </th>
                    <td mat-cell *matCellDef="let d"> {{ d.centerId || 'Bukavu UCB' }} </td>
                  </ng-container>
                  <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef> Statut </th>
                    <td mat-cell *matCellDef="let d"> 
                       <mat-chip class="status-chip" [class]="d.status">{{ d.status | uppercase }}</mat-chip>
                    </td>
                  </ng-container>
                  <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef> Preuve </th>
                    <td mat-cell *matCellDef="let d">
                       <button mat-icon-button color="primary" matTooltip="Voir Preuve Digitale">
                         <mat-icon>verified_user</mat-icon>
                       </button>
                    </td>
                  </ng-container>
                  <tr mat-header-row *matHeaderRowDef="['date', 'center', 'status', 'actions']"></tr>
                  <tr mat-row *matRowDef="let row; columns: ['date', 'center', 'status', 'actions'];"></tr>
                </table>
                <ng-template #noDonations>
                  <div class="empty-results">
                    <mat-icon>volunteer_activism</mat-icon>
                    <p>Aucun don enregistré. Devenez un héros aujourd'hui !</p>
                    <button mat-raised-button color="primary" routerLink="/donor/appointment">PRENDRE RENDEZ-VOUS</button>
                  </div>
                </ng-template>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>

        <!-- ONGLET QR CODE -->
        <mat-tab label="QR Code Exclusif">
          <div class="tab-content qr-tab">
            <mat-card class="glass-card qr-card-full">
              <mat-card-content>
                 <div class="qr-presentation">
                    <div class="qr-wrapper">
                       <img [src]="vm.qrCodeUrl" alt="QR Identity">
                       <div class="scan-line"></div>
                    </div>
                    <div class="qr-info">
                       <h3>Identité Numérique Donneur</h3>
                       <p class="highlight">Dernière mise à jour: {{ vm.stats.lastDonationDate | date:'short' }}</p>
                       <div class="instructions">
                          <mat-icon>info</mat-icon>
                          <span>Présentez ce code à l'hôpital pour bénéficier de vos avantages de donneur.</span>
                       </div>
                       <button mat-raised-button color="accent" class="regen-btn">
                         <mat-icon>refresh</mat-icon> RÉGÉNÉRER QR
                       </button>
                    </div>
                 </div>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .container { padding: 30px; }
    .dashboard-header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 25px; }
    .quick-actions { display: flex; gap: 10px; }
    .subtitle { color: var(--text-light); }
    
    .tab-content { padding: 25px 0; display: flex; gap: 25px; }
    .profile-tab { flex-direction: row; }
    .profile-card { flex: 2; }
    .side-column { flex: 1; display: flex; flex-direction: column; gap: 20px; }
    
    .profile-layout { display: flex; gap: 30px; align-items: start; }
    .avatar-section { text-align: center; }
    .avatar-circle.giant { width: 100px; height: 100px; font-size: 3rem; margin: 0 auto 15px; background: var(--bg-surface); border: 4px solid var(--primary-color); display: flex; align-items: center; justify-content: center; border-radius: 50%; }
    
    .info-section { flex: 1; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 20px; }
    .detail-item small { display: block; color: var(--text-light); font-size: 0.7rem; text-transform: uppercase; }
    .detail-item span { font-weight: bold; }
    .blood { color: var(--primary-color); }
    
    .stat-row { display: flex; justify-content: space-around; padding: 10px 0; }
    .stat-box { text-align: center; }
    .stat-box .val { display: block; font-size: 1.5rem; font-weight: 800; color: var(--primary-color); }
    
    .qr-presentation { display: flex; gap: 40px; align-items: center; padding: 20px; }
    .qr-wrapper { position: relative; padding: 10px; background: white; border-radius: 12px; border: 2px solid #eee; }
    .qr-wrapper img { width: 220px; height: 220px; }
    .scan-line { position: absolute; width: 100%; height: 2px; background: red; top: 0; animation: scan 3s infinite linear; box-shadow: 0 0 10px red; }
    @keyframes scan { from { top: 0%; } to { top: 100%; } }
    
    .qr-info { flex: 1; }
    .highlight { font-weight: bold; color: var(--text-light); }
    .instructions { display: flex; gap: 10px; align-items: center; background: rgba(0,0,0,0.03); padding: 15px; border-radius: 8px; margin: 20px 0; }
    .regen-btn { width: 100%; }
    
    .full-width-table { width: 100%; }
    .status-chip { border-radius: 12px; font-size: 0.7rem; font-weight: bold; }
    .status-chip.COMPLETED { background: #e8f5e9; color: #2e7d32; }
    
    .empty-results { text-align: center; padding: 40px; color: var(--text-light); }
  `]
})
export class DonorDashboardComponent implements OnInit {
  authService = inject(AuthService);
  qrService = inject(QrService);
  donorService = inject(DonorService);
  appointmentService = inject(AppointmentService);
  private platformId = inject(PLATFORM_ID);

  activeTab = 0;

  vm$: Observable<{
    user: User;
    donations: Donation[];
    qrCodeUrl: string;
    nextAppointment: Appointment | null;
    stats: {
      totalVolume: number;
      totalCount: number;
      lastDonationDate: Date | null;
      isEligible: boolean;
    };
  } | null> = this.authService.user$.pipe(
    switchMap(state => {
      if (state.loading || !state.profile) return of(null);
      const user = state.profile;

      return combineLatest([
        this.donorService.getDonationHistory(user.uid),
        this.appointmentService.getNextAppointment(user.uid),
        this.donorService.getDonorStats(user.uid)
      ]).pipe(
        map(([donations, nextAppointment, stats]) => ({
          user,
          donations,
          qrCodeUrl: this.qrService.generateQrCode(user.uid),
          nextAppointment,
          stats
        }))
      );
    })
  );

  ngOnInit() {}

  isDonor(user: User): user is Donor {
    return user.role === 'donor';
  }
}
