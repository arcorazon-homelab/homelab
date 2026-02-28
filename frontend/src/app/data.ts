import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment'; // Ajusta la ruta según donde lo creaste

@Injectable({
  providedIn: 'root'
})
export class DataService {
  // La URL de tu backend de Docker
  private url = `${environment.apiUrl}/usuarios`;

  constructor(private http: HttpClient) { }

  // Usamos las credenciales del archivo environment
  login(user = environment.apiUser, pwd = environment.apiPass) {
    return this.http.post(`${environment.apiUrl}/login`, { user, pwd });
  }

  getUsuarios() {
    return this.http.get(this.url);
  }

  // Dentro de la clase DataService en data.ts
  postUsuario(usuario: any) {
    return this.http.post(this.url, usuario);
  }
  
  // Ejemplo: http://localhost:3000/api/usuarios/65df123...
  eliminarUsuario(id: string) {
      return this.http.delete(`${this.url}/${id}`);
  }
  actualizarUsuario(id: string, datos: any) {
    return this.http.put(`${this.url}/${id}`, datos);
  }
}