import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http'; // <--- AGREGA ESTO
import { routes } from './app.routes';
import { withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth.interceptor'; // Importa el interceptor

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), 
    //provideHttpClient() // <--- Y ESTO
    provideHttpClient(withInterceptors([authInterceptor])) // <--- REGÍSTRALO AQUÍ
  ]
};