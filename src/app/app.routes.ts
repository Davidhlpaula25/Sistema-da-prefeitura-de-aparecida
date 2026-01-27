import { Routes } from '@angular/router';
import { ProcessoListaComponent } from './components/processo-lista/processo-lista.component';
import { ProcessoFormComponent } from './components/processo-form/processo-form.component';
import { ProcessoKanbanComponent } from './components/processo-kanban/processo-kanban.component';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'processos',
    component: ProcessoListaComponent,
    canActivate: [authGuard]
  },
  {
    path: 'processos/kanban',
    component: ProcessoKanbanComponent,
    canActivate: [authGuard]
  },
  {
    path: 'processos/novo',
    component: ProcessoFormComponent,
    canActivate: [authGuard]
  },
  {
    path: 'processos/editar/:id',
    component: ProcessoFormComponent,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
