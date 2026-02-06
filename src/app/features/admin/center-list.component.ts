import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { AdminService } from '../../core/services/admin.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-center-list',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  template: `
    <div class="container animate-in">
      <header class="page-header">
        <h1>Gestion des <span class="text-gradient">Centres de Don</span></h1>
        <button mat-raised-button color="primary">
          <mat-icon>add_business</mat-icon> AJOUTER UN CENTRE
        </button>
      </header>

      <mat-card class="glass-card table-card">
        <mat-card-content>
          <table mat-table [dataSource]="(centers$ | async) || []" class="full-width-table">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Nom du Centre</th>
              <td mat-cell *matCellDef="let c">{{ c.name }}</td>
            </ng-container>

            <ng-container matColumnDef="university">
              <th mat-header-cell *matHeaderCellDef>Université Associée</th>
              <td mat-cell *matCellDef="let c">{{ c.university }}</td>
            </ng-container>

            <ng-container matColumnDef="partner">
              <th mat-header-cell *matHeaderCellDef>Partenaire</th>
              <td mat-cell *matCellDef="let c">
                 <mat-chip [style.background-color]="c.partner ? '#e8f5e9' : '#ffebee'" 
                           [style.color]="c.partner ? '#2e7d32' : '#c62828'">
                    {{ c.partner ? 'OUI' : 'NON' }}
                 </mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let c">
                <button mat-icon-button color="primary"><mat-icon>edit</mat-icon></button>
                <button mat-icon-button [color]="c.active ? 'warn' : 'accent'">
                  <mat-icon>{{ c.active ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 30px; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
    .full-width-table { width: 100%; }
  `]
})
export class CenterListComponent {
  private adminService = inject(AdminService);
  displayedColumns = ['name', 'university', 'partner', 'actions'];
  centers$: Observable<any[]> = this.adminService.getEntities('centers');
}
