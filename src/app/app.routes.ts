import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

import { MainLayoutComponent } from './shared/main-layout.component';
import { LoginComponent } from './features/auth/login.component';
import { DonorDashboardComponent } from './features/donor/donor-dashboard.component';
import { DonorAppointmentComponent } from './features/donor/donor-appointment.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard.component';
import { DonorListComponent } from './features/admin/donor-list.component';
import { CenterListComponent } from './features/admin/center-list.component';
import { HospitalListComponent } from './features/admin/hospital-list.component';
import { AgentListComponent } from './features/admin/agent-list.component';
import { CenterDashboardComponent } from './features/center/center-dashboard.component';
import { CenterSearchComponent } from './features/center/center-search.component';
import { HospitalDashboardComponent } from './features/hospital/hospital-dashboard.component';
import { VerificationComponent } from './features/hospital/verification.component';

export const routes: Routes = [
  {
    path: 'auth',
    children: [
      { path: 'login', component: LoginComponent },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      // DONOR ROUTES
      {
        path: 'donor',
        canActivate: [roleGuard],
        data: { roles: ['donor', 'admin'] },
        children: [
          { path: '', component: DonorDashboardComponent },
          { path: 'appointment', component: DonorAppointmentComponent }
        ]
      },
      // ADMIN ROUTES
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        children: [
          { path: '', component: AdminDashboardComponent },
          { path: 'donors', component: DonorListComponent },
          { path: 'centers', component: CenterListComponent },
          { path: 'hospitals', component: HospitalListComponent },
          { path: 'agents', component: AgentListComponent }
        ]
      },
      // CENTER ROUTES
      {
        path: 'center',
        canActivate: [roleGuard],
        data: { roles: ['agent-center', 'admin'] },
        children: [
          { path: '', component: CenterDashboardComponent },
          { path: 'search', component: CenterSearchComponent }
        ]
      },
      // HOSPITAL ROUTES
      {
        path: 'hospital',
        canActivate: [roleGuard],
        data: { roles: ['agent-hospital', 'admin'] },
        children: [
          { path: '', component: HospitalDashboardComponent },
          { path: 'scan', component: VerificationComponent }
        ]
      },
      // SHARED ROUTES
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: '',
        redirectTo: 'donor',
        pathMatch: 'full'
      }
    ]
  },
  { path: '**', redirectTo: 'auth' }
];
