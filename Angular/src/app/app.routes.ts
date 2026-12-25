import { Routes } from '@angular/router';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Admin } from './page/admin/admin';
import { Catalog } from './page/catalog/catalog';
import { Home } from './page/home/home';
import { Login } from './page/login/login';
import { NotFound } from './page/not-found/not-found';
import { Profile } from './page/profile/profile';
import { QuestDetail } from './page/quest-detail/quest-detail';
import { Register } from './page/register/register';
import { adminGuard, authGuard } from './shared/services/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthLayout,
    children: [{ path: '', component: Login }],
  },
  {
    path: 'register',
    component: AuthLayout,
    children: [{ path: '', component: Register }],
  },
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', component: Home, title: 'Квесты города — пешеходные квесты' },
      { path: 'catalog', component: Catalog, title: 'Каталог квестов — Квесты города' },
      { path: 'quests/:id', component: QuestDetail, title: 'Квест — Квесты города' },
      {
        path: 'profile',
        component: Profile,
        canActivate: [authGuard],
        title: 'Личный кабинет — Квесты города',
      },
      {
        path: 'admin',
        component: Admin,
        canActivate: [adminGuard],
        title: 'Админ-панель — Квесты города',
      },
      { path: '**', component: NotFound, title: 'Страница не найдена' },
    ],
  },
];
