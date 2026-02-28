import { Component, signal, OnInit, inject, computed } from '@angular/core'; // Añadimos OnInit e inject
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common'; // Para usar *ngFor y *ngIf
import { DataService } from './data'; // Tu servicio de datos

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule], // Añadimos CommonModule aquí
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App implements OnInit {
  // Usamos un Signal para los usuarios, ¡estilo Angular 18!
  usuarios = signal<any[]>([]);
  usuarioEnEdicion = signal<any | null>(null); // Guardamos al usuario que se va a editar
  filtro = signal(''); // Nuevo: para el buscador

  // Usamos "inject" que es la forma moderna de traer servicios
  private dataService = inject(DataService);

  ngOnInit() {
    this.cargarUsuarios();
  }
  
  cargarUsuarios() {
    //this.dataService.getUsuarios().subscribe(data => this.usuarios.set(data as any[]));
    this.dataService.getUsuarios().subscribe({
      next: (data: any) => {
        this.usuarios.set(data); // Actualizamos el signal con los datos del backend
        console.log('Datos recibidos del backend:', data);
      },
      error: (err) => console.error('Error conectando al backend:', err)
    });
  }

  // guardar(nombre: string, email: string) {
  //   if (!nombre || !email) return;

  //   const nuevo = { nombre, email };
  //   this.dataService.postUsuario(nuevo).subscribe({
  //     next: () => {
  //       this.cargarUsuarios(); // Refrescamos la lista automáticamente
  //       console.log('¡Usuario guardado!');
  //     }
  //   });
  // }
  
  borrar(id: string) {
    if (confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      this.dataService.eliminarUsuario(id).subscribe({
        next: () => {
          // Actualizamos la lista local filtrando el que acabamos de borrar
          this.usuarios.update(actuales => actuales.filter(u => u._id !== id));
          console.log('Usuario eliminado');
        },
        error: (err) => console.error('Error al borrar:', err)
      });
    }
  }


  // Función para preparar la edición
  prepararEdicion(u: any, nombreInput: HTMLInputElement, emailInput: HTMLInputElement) {
    this.usuarioEnEdicion.set(u);
    nombreInput.value = u.nombre;
    emailInput.value = u.email;
  }

  guardar(nombre: string, email: string) {
    if (!nombre || !email) return;
    const datos = { nombre, email };

    if (this.usuarioEnEdicion()) {
      // MODO EDICIÓN
      const id = this.usuarioEnEdicion()._id;
      this.dataService.actualizarUsuario(id, datos).subscribe({
        next: () => {
          this.cargarUsuarios();
          this.usuarioEnEdicion.set(null); // Limpiamos modo edición
        }
      });
    } else {
      // MODO CREACIÓN (lo que ya tenías)
      this.dataService.postUsuario(datos).subscribe({
        next: () => this.cargarUsuarios()
      });
    }
  }

  // Este se actualiza solo cuando cambia 'usuarios' o 'filtro'
  usuariosFiltrados = computed(() => {
    const termino = this.filtro().toLowerCase();
    return this.usuarios().filter(u => 
      u.nombre.toLowerCase().includes(termino) || 
      u.email.toLowerCase().includes(termino)
    );
  });

  mensaje = signal<{ texto: string, tipo: 'success' | 'error' } | null>(null);

mostrarToast(texto: string, tipo: 'success' | 'error' = 'success') {
  this.mensaje.set({ texto, tipo });
  setTimeout(() => this.mensaje.set(null), 3000); // Desaparece en 3 seg
}

// Ejemplo de uso en borrar():
// this.mostrarToast('Usuario eliminado', 'success');

}