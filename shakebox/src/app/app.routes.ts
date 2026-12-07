import { Routes } from '@angular/router';
import { TabsPage } from './pages/tabs/tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: 'shake', loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage) },
      { path: 'saved', loadComponent: () => import('./pages/saved/saved.page').then((m) => m.SavedPage) },
      { path: 'settings', loadComponent: () => import('./pages/settings/settings.page').then((m) => m.SettingsPage) },
      { path: '', redirectTo: 'shake', pathMatch: 'full' },
    ],
  },
];
