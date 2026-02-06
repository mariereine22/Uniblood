import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { Appointment, QuestionnaireResult } from '../../core/models/appointment.model';
import { finalize, take, from } from 'rxjs';
import { filter } from 'rxjs/operators';

import { MaterialModule } from '../../shared/material.module';

@Component({
  selector: 'app-donor-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MaterialModule, ReactiveFormsModule],
  template: `
    <div class="container animate-in">
      <mat-card class="glass-card appointment-card">
        <mat-card-header>
           <button mat-icon-button routerLink="/donor">
             <mat-icon>arrow_back</mat-icon>
           </button>
           <mat-card-title>Prendre un rendez-vous</mat-card-title>
           <mat-card-subtitle>Suivez les étapes pour confirmer votre don</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <mat-stepper [linear]="true" #stepper>
            <!-- STAGE 1: Questionnaire -->
            <mat-step [stepControl]="questionnaireFormGroup" label="Questionnaire">
              <div class="step-container">
                <form [formGroup]="questionnaireFormGroup">
                  <div class="info-banner">
                    <mat-icon>info</mat-icon>
                    <p>Répondez honnêtement pour garantir la sécurité du don.</p>
                  </div>

                  <div class="question-list">
                    <div class="question-row">
                      <span>Vous sentez-vous bien aujourd'hui ?</span>
                      <mat-button-toggle-group formControlName="isFeelingWell">
                        <mat-button-toggle [value]="true">OUI</mat-button-toggle>
                        <mat-button-toggle [value]="false">NON</mat-button-toggle>
                      </mat-button-toggle-group>
                    </div>
                    
                    <div class="question-row">
                      <span>Antibiotiques (7 derniers jours) ?</span>
                      <mat-button-toggle-group formControlName="hasAntibiotics">
                        <mat-button-toggle [value]="true">OUI</mat-button-toggle>
                        <mat-button-toggle [value]="false">NON</mat-button-toggle>
                      </mat-button-toggle-group>
                    </div>

                    <div class="question-row">
                      <span>Tatouage/Piercing (6 derniers mois) ?</span>
                      <mat-button-toggle-group formControlName="hasTattoo">
                        <mat-button-toggle [value]="true">OUI</mat-button-toggle>
                        <mat-button-toggle [value]="false">NON</mat-button-toggle>
                      </mat-button-toggle-group>
                    </div>

                    <div class="question-row">
                      <span>Comprenez-vous que votre sang sera testé ?</span>
                      <mat-button-toggle-group formControlName="understandsTesting">
                        <mat-button-toggle [value]="true">OUI</mat-button-toggle>
                        <mat-button-toggle [value]="false">NON</mat-button-toggle>
                      </mat-button-toggle-group>
                    </div>
                  </div>

                  <div class="actions">
                    <button mat-raised-button color="primary" matStepperNext [disabled]="!questionnaireFormGroup.get('understandsTesting')?.value">SUIVANT</button>
                  </div>
                </form>
              </div>
            </mat-step>

            <!-- STAGE 2: Schedule -->
            <mat-step label="Date & Lieu">
              <div class="step-container">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Centre de don</mat-label>
                  <mat-select [(ngModel)]="location">
                    <mat-option value="Centre de Transfusion UCB">Centre de Transfusion UCB</mat-option>
                    <mat-option value="Hôpital Provincial de Bukavu">Hôpital Provincial de Bukavu</mat-option>
                    <mat-option value="Cliniques Universitaires UOB">Cliniques Universitaires UOB</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Date du rendez-vous</mat-label>
                  <input matInput [matDatepicker]="picker" [(ngModel)]="date" [min]="now">
                  <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                  <mat-datepicker #picker></mat-datepicker>
                </mat-form-field>

                <div class="warning-box" *ngIf="!isEligible()">
                  <mat-icon>warning</mat-icon>
                  <span>Vous pourriez ne pas être éligible. Un médecin confirmera sur place.</span>
                </div>

                <div class="actions">
                  <button mat-button matStepperPrevious>RETOUR</button>
                  <button mat-raised-button color="primary" (click)="submit()" [disabled]="!date || isLoading">
                    {{ isLoading ? 'CONFIRMATION...' : 'CONFIRMER' }}
                  </button>
                </div>
              </div>
            </mat-step>

            <!-- Success -->
            <mat-step label="Terminé" [completed]="success">
              <div class="success-container animate-in" *ngIf="success">
                <mat-icon class="done-icon">check_circle</mat-icon>
                <h2>Rendez-vous confirmé !</h2>
                <p>À bientôt au {{ location }} le {{ date | date:'mediumDate' }}.</p>
                <button mat-raised-button color="accent" routerLink="/donor">RETOUR À L'ACCUEIL</button>
              </div>
            </mat-step>
          </mat-stepper>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 40px 20px; display: flex; justify-content: center; }
    .appointment-card { max-width: 700px; width: 100%; }
    .step-container { padding: 20px 0; }
    
    .info-banner { background: #e3f2fd; padding: 10px 15px; border-radius: 8px; display: flex; align-items: center; gap: 10px; margin-bottom: 20px; color: #1565c0; font-size: 0.9rem; }
    
    .question-list { display: flex; flex-direction: column; gap: 15px; margin-bottom: 25px; }
    .question-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee; }
    
    .full-width { width: 100%; margin-bottom: 15px; }
    .actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
    
    .warning-box { background: #fff3e0; padding: 10px; border-radius: 8px; display: flex; align-items: center; gap: 10px; color: #e65100; font-size: 0.85rem; margin-bottom: 15px; }
    
    .success-container { text-align: center; padding: 40px 0; }
    .done-icon { font-size: 4rem; width: 4rem; height: 4rem; color: #4caf50; margin-bottom: 20px; }
  `]
})
export class DonorAppointmentComponent implements OnInit {
  private authService = inject(AuthService);
  private appointmentService = inject(AppointmentService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  questionnaireFormGroup: FormGroup;
  isLoading = false;
  now = new Date();
  success = false;

  location = 'Centre de Transfusion UCB';
  date = '';

  constructor() {
    this.questionnaireFormGroup = this.fb.group({
      isFeelingWell: [true, Validators.required],
      hasAntibiotics: [false, Validators.required],
      hasTattoo: [false, Validators.required],
      understandsTesting: [true, Validators.requiredTrue]
    });
  }

  ngOnInit() {}

  isEligible() {
    const q = this.questionnaireFormGroup.value;
    return q.isFeelingWell && !q.hasAntibiotics && !q.hasTattoo;
  }

  submit() {
    this.authService.user$.pipe(
      filter(state => !state.loading && !!state.profile),
      take(1)
    ).subscribe(state => {
      const profile = state.profile!;
      this.isLoading = true;
      
      const appointment: Omit<Appointment, 'id' | 'createdAt'> = {
        donorId: profile.uid,
        donorName: profile.displayName || 'Donneur',
        date: new Date(this.date),
        location: this.location,
        status: 'scheduled',
        questionnaire: this.questionnaireFormGroup.value
      };

      from(this.appointmentService.bookAppointment(appointment)).pipe(
        finalize(() => this.isLoading = false)
      ).subscribe({
        next: () => {
          this.success = true;
          // Navigation happens via [routerLink] or manual timeout
        },
        error: (err) => {
          console.error('DonorAppointmentComponent: Error saving appointment:', err);
          alert('Erreur lors de la confirmation. Veuillez réessayer.');
        }
      });
    });
  }
}
