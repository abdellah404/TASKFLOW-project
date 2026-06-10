import { Routes } from '@angular/router';

// Pages publiques
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';

import { MainLayout } from './layouts/main-layout/main-layout';

// Pages client
import { Projects } from './pages/projects/projects';
import { Tasks } from './pages/tasks/tasks';
import { Board } from './pages/board/board';
import { Statistics } from './pages/statistics/statistics';
import { Team } from './pages/team/team';

// Pages Admin
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { AdminUsers } from './pages/admin-users/admin-users';
import { AdminStats } from './pages/admin-stats/admin-stats';
import { AdminSettings } from './pages/admin-settings/admin-settings';

import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'projects', pathMatch: 'full' },
      { path: 'projects', component: Projects },
      { path: 'tasks', component: Tasks },
      { path: 'board/:projectId', component: Board },
      { path: 'statistics/:projectId', component: Statistics },
      { path: 'team/:projectId', component: Team },
    ]
  },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      { path: 'users', component: AdminUsers },
      { path: 'stats', component: AdminStats },
      { path: 'settings', component: AdminSettings },
    ]
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
