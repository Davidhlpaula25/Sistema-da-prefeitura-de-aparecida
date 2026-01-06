import { Routes } from '@angular/router';
import { ProcessoListaComponent } from './components/processo-lista/processo-lista.component';
import { ProcessoFormComponent } from './components/processo-form/processo-form.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/processos',
    pathMatch: 'full'
  },
  {
    path: 'processos',
    component: ProcessoListaComponent
  },
  {
    path: 'processos/novo',
    component: ProcessoFormComponent
  },
  {
    path: 'processos/editar/:id',
    component: ProcessoFormComponent
  },
  {
    path: '**',
    redirectTo: '/processos'
  }
];
