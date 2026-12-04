
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// ==========================================
// CATEGORÍA
// ==========================================

export interface Categoria {
  idCategoria: number;
  nombre: string;
  descripcion: string | null;
  estado: boolean;
}

// ==========================================
// PRODUCTO
// ==========================================

export interface Producto {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  disponible: boolean;
  categoria: {
    idCategoria: number;
    nombre: string;
  };
}

// ==========================================
// PRODUCTO PARA EL CATÁLOGO PÚBLICO
// ==========================================

export interface ProductoCatalogo {
  idProducto: number;
  idCategoria: number;
  categoria: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  disponible: boolean;
  rutaImagen: string | null;
  imagenes: ProductoImagenCatalogo[];
}

// ==========================================
// IMÁGENES DEL CATÁLOGO
// ==========================================

export interface ProductoImagenCatalogo {
  idImagen?: number;
  rutaImagen: string;
  imagenPrincipal: boolean;
  orden: number;
}

// ==========================================
// DATOS PARA REGISTRAR Y ACTUALIZAR
// ==========================================

export interface ProductoRequest {
  nombre: string;
  descripcion: string | null;
  precio: number;
  disponible: boolean;
  categoria: {
    idCategoria: number;
  };
}

// ==========================================
// IMAGEN DEL PRODUCTO
// ==========================================

export interface ProductoImagen {
  idImagen: number;
  nombreArchivo: string;
  rutaImagen: string;
  imagenPrincipal: boolean;
  orden: number;
  fechaRegistro?: string;
}

// ==========================================
// SERVICIO DE PRODUCTOS
// ==========================================

@Injectable({
  providedIn: 'root'
})
export class ProductoApiService {

  private readonly apiUrl =
    'http://localhost:8080/api/productos';

  private readonly categoriaUrl =
    'http://localhost:8080/api/categorias';

  private readonly catalogoUrl =
    'http://localhost:8080/api/catalogo/productos';

  private readonly imagenBaseUrl =
    'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // ==========================================
  // LISTAR PRODUCTOS (ADMINISTRACIÓN)
  // ==========================================

  listarProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl);
  }

  // ==========================================
  // LISTAR CATÁLOGO CON GALERÍA DE IMÁGENES
  // ==========================================

  listarCatalogoProductos(): Observable<ProductoCatalogo[]> {
    return this.http.get<ProductoCatalogo[]>(
      this.catalogoUrl
    );
  }

  // ==========================================
  // BUSCAR PRODUCTO POR ID
  // ==========================================

  obtenerProducto(id: number): Observable<Producto> {
    return this.http.get<Producto>(
      `${this.apiUrl}/${id}`
    );
  }

  // ==========================================
  // BUSCAR POR CATEGORÍA
  // ==========================================

  buscarPorCategoria(
    idCategoria: number
  ): Observable<Producto[]> {

    return this.http.get<Producto[]>(
      `${this.apiUrl}/categoria/${idCategoria}`
    );
  }

  // ==========================================
  // BUSCAR POR NOMBRE
  // ==========================================

  buscarPorNombre(nombre: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      `${this.apiUrl}/buscar`,
      { params: { nombre } }
    );
  }

  // ==========================================
  // REGISTRAR PRODUCTO
  // ==========================================

  registrarProducto(
    datos: ProductoRequest
  ): Observable<Producto> {

    return this.http.post<Producto>(
      this.apiUrl,
      datos
    );
  }

  // ==========================================
  // ACTUALIZAR PRODUCTO
  // ==========================================

  actualizarProducto(
    id: number,
    datos: ProductoRequest
  ): Observable<Producto> {

    return this.http.put<Producto>(
      `${this.apiUrl}/${id}`,
      datos
    );
  }

  // ==========================================
  // CAMBIAR DISPONIBILIDAD
  // ==========================================

  cambiarDisponibilidad(
    id: number,
    disponible: boolean
  ): Observable<Producto> {

    return this.http.patch<Producto>(
      `${this.apiUrl}/${id}/disponibilidad`,
      null,
      {
        params: {
          disponible: disponible.toString()
        }
      }
    );
  }

  // ==========================================
  // DESACTIVAR PRODUCTO
  // ==========================================

  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  // ==========================================
  // LISTAR CATEGORÍAS
  // ==========================================

  listarCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(
      this.categoriaUrl
    );
  }

  // ==========================================
  // LISTAR IMÁGENES DE UN PRODUCTO
  // ==========================================

  listarImagenes(
    idProducto: number
  ): Observable<ProductoImagen[]> {

    return this.http.get<ProductoImagen[]>(
      `${this.apiUrl}/${idProducto}/imagenes`
    );
  }

  // ==========================================
  // OBTENER IMAGEN PRINCIPAL
  // ==========================================

  obtenerImagenPrincipal(
    idProducto: number
  ): Observable<ProductoImagen> {

    return this.http.get<ProductoImagen>(
      `${this.apiUrl}/${idProducto}/imagen-principal`
    );
  }

  // ==========================================
  // SUBIR IMAGEN
  // ==========================================

  subirImagen(
    idProducto: number,
    archivo: File,
    imagenPrincipal: boolean,
    orden: number
  ): Observable<ProductoImagen> {

    const formData = new FormData();

    formData.append('archivo', archivo);
    formData.append('imagenPrincipal', String(imagenPrincipal));
    formData.append('orden', String(orden));

    return this.http.post<ProductoImagen>(
      `${this.apiUrl}/${idProducto}/imagenes`,
      formData
    );
  }

  // ==========================================
  // CAMBIAR IMAGEN PRINCIPAL
  // ==========================================

  establecerImagenPrincipal(
    idImagen: number
  ): Observable<ProductoImagen> {

    return this.http.patch<ProductoImagen>(
      `${this.apiUrl}/imagenes/${idImagen}/principal`,
      null
    );
  }

  // ==========================================
  // ACTUALIZAR ORDEN DE LAS FOTOGRAFÍAS
  // ==========================================

  actualizarOrdenImagenes(
    idProducto: number,
    idsImagenes: number[]
  ): Observable<ProductoImagen[]> {

    return this.http.put<ProductoImagen[]>(
      `${this.apiUrl}/${idProducto}/imagenes/orden`,
      idsImagenes
    );
  }

  // ==========================================
  // ELIMINAR IMAGEN
  // ==========================================

  eliminarImagen(idImagen: number): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/imagenes/${idImagen}`
    );
  }

  // ==========================================
  // CONSTRUIR URL COMPLETA DE IMAGEN
  // ==========================================

  obtenerUrlImagen(
    rutaImagen: string | null | undefined
  ): string {

    if (!rutaImagen) {
      return '';
    }

    if (rutaImagen.startsWith('http')) {
      return rutaImagen;
    }

    return `${this.imagenBaseUrl}${rutaImagen.startsWith('/') ? '' : '/'}${rutaImagen}`;
  }

}
