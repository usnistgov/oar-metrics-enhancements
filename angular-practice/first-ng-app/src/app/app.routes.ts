import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '', // empty route
        pathMatch: 'full', // required if empty route
        loadComponent: () => {
            return import('./home/home.component').then((m) => m.HomeComponent)
        },
    },
    {
        path: 'todos',
        loadComponent: () => {
            return import('./todos/todos.component').then((m) => m.TodosComponent)
        }
    }
];
