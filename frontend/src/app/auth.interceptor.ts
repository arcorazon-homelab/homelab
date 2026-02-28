import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { DataService } from './data';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../environments/environment'; // Ajusta la ruta según donde lo creaste

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const dataService = inject(DataService);
  const token = localStorage.getItem('token');

  // Clonamos la petición para añadir el Header de seguridad
  let clonedReq = req;
  if (token) {
    clonedReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(clonedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si el error es 401 (Token expirado) o 403 (No hay token)
      if ((error.status === 401 || error.status === 403) && !req.url.includes('/api/login')) {
        console.log('⚠️ Acceso denegado o token expirado. Intentando auto-login...');
        return dataService.login(environment.apiUser, environment.apiPass).pipe(
          switchMap((res: any) => {
            localStorage.setItem('token', res.token);
            // Reintentamos la petición original con el nuevo token
            const newReq = req.clone({
              setHeaders: { Authorization: `Bearer ${res.token}` }
            });
            return next(newReq);
          })
        );
      }
      return throwError(() => error);
    })
  );
};