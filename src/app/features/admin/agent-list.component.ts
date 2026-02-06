import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { AdminService } from '../../core/services/admin.service';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-agent-list',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  template: `
    <div class="container animate-in">
      <header class="page-header">
        <h1>Gestion des <span class="text-gradient">Agents</span></h1>
        <button mat-raised-button color="primary">
          <mat-icon>person_add_alt</mat-icon> CRÉER AGENT
        </button>
      </header>

      <mat-card class="glass-card table-card">
        <mat-card-content>
          <table mat-table [dataSource]="(agents$ | async) || []" class="full-width-table">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Nom</th>
              <td mat-cell *matCellDef="let a">{{ a.name }}</td>
            </ng-container>

            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let a">{{ a.email }}</td>
            </ng-container>

            <ng-container matColumnDef="role">
              <th mat-header-cell *matHeaderCellDef>Rôle</th>
              <td mat-cell *matCellDef="let a">
                <mat-chip [color]="a.role === 'CENTRE_AGENT' ? 'primary' : 'accent'" selected>
                  {{ a.role }}
                </mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="linkedTo">
              <th mat-header-cell *matHeaderCellDef>Structure Liée</th>
              <td mat-cell *matCellDef="let a">{{ a.linkedTo }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let a">
                <button mat-icon-button color="primary"><mat-icon>edit</mat-icon></button>
                <button mat-icon-button color="warn"><mat-icon>block</mat-icon></button>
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
export class AgentListComponent {
  private adminService = inject(AdminService);
  displayedColumns = ['name', 'email', 'role', 'linkedTo', 'actions'];
  
  agents$ = this.adminService.getAllUsers().pipe(
    map(users => users
      .filter(u => u.role !== 'donor')
      .map(u => ({
        name: u.displayName || 'Sans nom',
        email: u.email,
        role: u.role,
        linkedTo: (u as any).centerId || 'N/A'
      }))
    )
  );
}
