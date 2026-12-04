
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ProductoApiService,
  Producto,
  Categoria,
  ProductoRequest,
  ProductoImagen
} from '../../services/producto-api.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.scss'
})
export class Productos implements OnInit, OnDestroy {

  // ==========================================
  // DATOS PRINCIPALES
  // ==========================================

  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  categorias: Categoria[] = [];

  // IMÁGENES PRINCIPALES DEL LISTADO
  imagenesPrincipales: { [idProducto: number]: string } = {};

  // ==========================================
  // GALERÍA DEL PRODUCTO
  // ==========================================

  imagenesProducto: ProductoImagen[] = [];

  archivoSeleccionado: File | null = null;
  vistaPreviaImagen: string | null = null;

  nuevaImagenPrincipal = false;
  ordenNuevaImagen = 1;

  cargandoImagenes = false;
  subiendoImagen = false;

  // CONTROL DEL CAMBIO DE IMAGEN PRINCIPAL
  imagenCambiandoPrincipalId: number | null = null;

  // ==========================================
  // DRAG & DROP DE FOTOGRAFÍAS
  // ==========================================

  imagenArrastradaId: number | null = null;
  guardandoOrden = false;

  errorImagen = '';
  mensajeImagen = '';

  // ==========================================
  // BÚSQUEDA Y FILTROS
  // ==========================================

  buscando = '';
  categoriaSeleccionada = '';

  // ==========================================
  // ESTADOS GENERALES
  // ==========================================

  cargando = false;
  error = '';
  mensaje = '';

  mostrarModal = false;
  editando = false;
  guardando = false;

  productoSeleccionado: Producto | null = null;

  private temporizadorMensaje?: ReturnType<typeof setTimeout>;

  // ==========================================
  // FORMULARIO
  // ==========================================

  formulario: ProductoRequest = {
    nombre: '',
    descripcion: '',
    precio: 0,
    disponible: true,
    categoria: {
      idCategoria: 0
    }
  };

  constructor(
    public productoService: ProductoApiService
  ) {}

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  ngOnInit(): void {
    this.listarProductos();
    this.listarCategorias();
  }

  ngOnDestroy(): void {

    this.limpiarVistaPrevia();

    if (this.temporizadorMensaje) {
      clearTimeout(this.temporizadorMensaje);
    }
  }

  // ==========================================
  // LISTAR PRODUCTOS
  // ==========================================

  listarProductos(): void {

    this.cargando = true;
    this.error = '';

    this.productoService.listarProductos().subscribe({

      next: (respuesta) => {

        this.productos = respuesta;
        this.aplicarFiltros();

        this.cargarImagenesPrincipales();

        this.cargando = false;
      },

      error: (error) => {

        console.error('Error al listar productos:', error);

        this.error = 'No se pudieron cargar los productos.';

        this.cargando = false;
      }

    });
  }

  // ==========================================
  // CARGAR IMÁGENES PRINCIPALES
  // ==========================================

  cargarImagenesPrincipales(): void {

    this.imagenesPrincipales = {};

    this.productos.forEach(producto => {

      this.productoService
        .obtenerImagenPrincipal(producto.idProducto)
        .subscribe({

          next: (imagen: ProductoImagen) => {

            if (imagen?.rutaImagen) {

              this.imagenesPrincipales[producto.idProducto] =
                this.productoService.obtenerUrlImagen(
                  imagen.rutaImagen
                );
            }

          },

          error: () => {
            delete this.imagenesPrincipales[producto.idProducto];
          }

        });

    });
  }

  // ==========================================
  // LISTAR CATEGORÍAS
  // ==========================================

  listarCategorias(): void {

    this.productoService.listarCategorias().subscribe({

      next: (respuesta) => {

        this.categorias = respuesta.filter(
          categoria => categoria.estado
        );

      },

      error: (error) => {
        console.error('Error al listar categorías:', error);
      }

    });
  }

  // ==========================================
  // BUSCAR Y FILTRAR
  // ==========================================

  aplicarFiltros(): void {

    const texto = this.buscando.trim().toLowerCase();

    this.productosFiltrados = this.productos.filter(producto => {

      const coincideNombre =
        producto.nombre.toLowerCase().includes(texto);

      const coincideCategoria =
        this.categoriaSeleccionada === '' ||
        producto.categoria?.idCategoria ===
          Number(this.categoriaSeleccionada);

      return coincideNombre && coincideCategoria;

    });
  }

  // ==========================================
  // ABRIR MODAL DE REGISTRO
  // ==========================================

  abrirRegistro(): void {

    this.editando = false;
    this.productoSeleccionado = null;

    this.limpiarGaleria();

    this.formulario = {
      nombre: '',
      descripcion: '',
      precio: 0,
      disponible: true,
      categoria: {
        idCategoria: 0
      }
    };

    this.error = '';
    this.mostrarModal = true;
  }

  // ==========================================
  // ABRIR MODAL DE EDICIÓN
  // ==========================================

  abrirEdicion(producto: Producto): void {

    this.editando = true;
    this.productoSeleccionado = producto;

    this.formulario = {
      nombre: producto.nombre,
      descripcion: producto.descripcion ?? '',
      precio: producto.precio,
      disponible: producto.disponible,
      categoria: {
        idCategoria: producto.categoria.idCategoria
      }
    };

    this.error = '';
    this.mostrarModal = true;

    // CARGAR GALERÍA DEL PRODUCTO
    this.cargarGaleria(producto.idProducto);
  }

  // ==========================================
  // CARGAR GALERÍA
  // ==========================================

  cargarGaleria(idProducto: number): void {

    this.cargandoImagenes = true;
    this.imagenesProducto = [];
    this.errorImagen = '';

    this.productoService.listarImagenes(idProducto).subscribe({

      next: (imagenes) => {

        this.imagenesProducto = [...imagenes].sort(
          (a, b) => a.orden - b.orden
        );

        this.cargandoImagenes = false;

        this.ordenNuevaImagen =
          this.imagenesProducto.length + 1;

      },

      error: (error) => {

        console.error('Error al cargar galería:', error);

        this.errorImagen =
          'No se pudieron cargar las fotografías.';

        this.cargandoImagenes = false;

      }

    });
  }

  // ==========================================
  // SELECCIONAR FOTOGRAFÍA
  // ==========================================

  seleccionarArchivo(event: Event): void {

    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];

    this.errorImagen = '';
    this.mensajeImagen = '';

    if (!archivo) {
      return;
    }

    const tiposPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!tiposPermitidos.includes(archivo.type)) {

      this.errorImagen =
        'Formato no permitido. Utiliza JPG, PNG o WEBP.';

      input.value = '';
      return;
    }

    const tamanoMaximo = 5 * 1024 * 1024;

    if (archivo.size > tamanoMaximo) {

      this.errorImagen =
        'La fotografía no debe superar los 5 MB.';

      input.value = '';
      return;
    }

    this.limpiarVistaPrevia();

    this.archivoSeleccionado = archivo;

    this.vistaPreviaImagen =
      URL.createObjectURL(archivo);

    this.nuevaImagenPrincipal =
      this.imagenesProducto.length === 0;
  }

  // ==========================================
  // QUITAR ARCHIVO SELECCIONADO
  // ==========================================

  quitarArchivoSeleccionado(): void {

    this.archivoSeleccionado = null;

    this.limpiarVistaPrevia();

    const input = document.getElementById(
      'archivoImagen'
    ) as HTMLInputElement | null;

    if (input) {
      input.value = '';
    }

    this.errorImagen = '';
  }

  // ==========================================
  // LIMPIAR VISTA PREVIA
  // ==========================================

  private limpiarVistaPrevia(): void {

    if (this.vistaPreviaImagen?.startsWith('blob:')) {
      URL.revokeObjectURL(this.vistaPreviaImagen);
    }

    this.vistaPreviaImagen = null;
  }

  // ==========================================
  // SUBIR FOTOGRAFÍA
  // ==========================================

  subirImagenProducto(): void {

    if (!this.productoSeleccionado) {
      this.errorImagen = 'No hay un producto seleccionado.';
      return;
    }

    if (!this.archivoSeleccionado) {
      this.errorImagen = 'Selecciona una fotografía.';
      return;
    }

    if (this.subiendoImagen || this.guardandoOrden) {
      return;
    }

    this.subiendoImagen = true;
    this.errorImagen = '';
    this.mensajeImagen = '';

    const idProducto =
      this.productoSeleccionado.idProducto;

    this.productoService.subirImagen(
      idProducto,
      this.archivoSeleccionado,
      this.nuevaImagenPrincipal,
      this.ordenNuevaImagen
    ).subscribe({

      next: () => {

        const eraPrincipal = this.nuevaImagenPrincipal;

        this.subiendoImagen = false;

        this.archivoSeleccionado = null;
        this.limpiarVistaPrevia();

        const input = document.getElementById(
          'archivoImagen'
        ) as HTMLInputElement | null;

        if (input) {
          input.value = '';
        }

        this.mensajeImagen =
          'Fotografía subida correctamente.';

        this.cargarGaleria(idProducto);

        // ACTUALIZAR IMAGEN PRINCIPAL DEL LISTADO
        if (eraPrincipal) {
          this.cargarImagenesPrincipales();
        }

        this.nuevaImagenPrincipal = false;

      },

      error: (error) => {

        console.error('Error al subir fotografía:', error);

        this.subiendoImagen = false;

        this.errorImagen =
          error.error?.mensaje ||
          error.error?.message ||
          'No se pudo subir la fotografía.';

      }

    });
  }

  // ==========================================
  // ESTABLECER IMAGEN PRINCIPAL
  // ==========================================

  establecerImagenPrincipal(imagen: ProductoImagen): void {

    if (
      imagen.imagenPrincipal ||
      this.imagenCambiandoPrincipalId !== null ||
      this.guardandoOrden
    ) {
      return;
    }

    this.errorImagen = '';
    this.mensajeImagen = '';

    this.imagenCambiandoPrincipalId = imagen.idImagen;

    this.productoService
      .establecerImagenPrincipal(imagen.idImagen)
      .subscribe({

        next: () => {

          this.imagenCambiandoPrincipalId = null;

          this.mensajeImagen =
            'Imagen principal actualizada correctamente.';

          // ACTUALIZAR GALERÍA
          if (this.productoSeleccionado) {

            this.cargarGaleria(
              this.productoSeleccionado.idProducto
            );

          }

          // ACTUALIZAR IMAGEN PRINCIPAL DEL LISTADO
          this.cargarImagenesPrincipales();

        },

        error: (error) => {

          console.error(
            'Error al cambiar imagen principal:',
            error
          );

          this.imagenCambiandoPrincipalId = null;

          this.errorImagen =
            error.error?.mensaje ||
            error.error?.message ||
            'No se pudo cambiar la imagen principal.';

        }

      });
  }

  // ==========================================
  // DRAG & DROP: ARRASTRAR FOTOGRAFÍA
  // ==========================================

  arrastrarImagen(
    event: DragEvent,
    imagen: ProductoImagen
  ): void {

    if (this.guardandoOrden || this.cargandoImagenes) {
      event.preventDefault();
      return;
    }

    this.imagenArrastradaId = imagen.idImagen;

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';

      event.dataTransfer.setData(
        'text/plain',
        String(imagen.idImagen)
      );
    }
  }

  // ==========================================
  // DRAG & DROP: PERMITIR SOLTAR
  // ==========================================

  permitirSoltarImagen(event: DragEvent): void {

    event.preventDefault();

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  // ==========================================
  // DRAG & DROP: CAMBIAR POSICIÓN
  // ==========================================

  soltarImagen(
    event: DragEvent,
    imagenDestino: ProductoImagen
  ): void {

    event.preventDefault();

    if (
      this.guardandoOrden ||
      this.imagenArrastradaId === null ||
      !this.productoSeleccionado
    ) {
      return;
    }

    const idArrastrado = Number(
      event.dataTransfer?.getData('text/plain') ||
      this.imagenArrastradaId
    );

    const indiceOrigen = this.imagenesProducto.findIndex(
      imagen => imagen.idImagen === idArrastrado
    );

    const indiceDestino = this.imagenesProducto.findIndex(
      imagen => imagen.idImagen === imagenDestino.idImagen
    );

    this.imagenArrastradaId = null;

    if (
      indiceOrigen === -1 ||
      indiceDestino === -1 ||
      indiceOrigen === indiceDestino
    ) {
      return;
    }

    // GUARDAR COPIA DEL ORDEN ANTERIOR
    const ordenAnterior = this.imagenesProducto.map(imagen => ({
      ...imagen
    }));

    // CREAR NUEVO ORDEN
    const nuevasImagenes = [...this.imagenesProducto];

    const [imagenMovida] = nuevasImagenes.splice(
      indiceOrigen,
      1
    );

    nuevasImagenes.splice(
      indiceDestino,
      0,
      imagenMovida
    );

    // ASIGNAR ORDEN CONSECUTIVO
    nuevasImagenes.forEach((imagen, indice) => {
      imagen.orden = indice + 1;
    });

    // ACTUALIZAR VISUALMENTE
    this.imagenesProducto = nuevasImagenes;

    this.guardandoOrden = true;
    this.errorImagen = '';
    this.mensajeImagen = '';

    const idsImagenes = nuevasImagenes.map(
      imagen => imagen.idImagen
    );

    // GUARDAR NUEVO ORDEN EN EL BACKEND
    this.productoService.actualizarOrdenImagenes(
      this.productoSeleccionado.idProducto,
      idsImagenes
    ).subscribe({

      next: (imagenesActualizadas) => {

        this.imagenesProducto = [...imagenesActualizadas].sort(
          (a, b) => a.orden - b.orden
        );

        this.guardandoOrden = false;

        this.mensajeImagen =
          'Orden de fotografías actualizado correctamente.';

      },

      error: (error) => {

        console.error(
          'Error al actualizar el orden de fotografías:',
          error
        );

        // RESTAURAR ORDEN ANTERIOR
        this.imagenesProducto = ordenAnterior;

        this.guardandoOrden = false;

        this.errorImagen =
          error.error?.mensaje ||
          error.error?.message ||
          'No se pudo guardar el nuevo orden de fotografías.';

      }

    });
  }

  // ==========================================
  // DRAG & DROP: FINALIZAR ARRASTRE
  // ==========================================

  finalizarArrastreImagen(): void {
    this.imagenArrastradaId = null;
  }

  // ==========================================
  // ELIMINAR FOTOGRAFÍA
  // ==========================================

  eliminarImagenProducto(imagen: ProductoImagen): void {

    if (this.guardandoOrden || this.subiendoImagen) {
      return;
    }

    const confirmar = window.confirm(
      '¿Estás seguro de eliminar esta fotografía?'
    );

    if (!confirmar) {
      return;
    }

    this.errorImagen = '';
    this.mensajeImagen = '';

    this.productoService
      .eliminarImagen(imagen.idImagen)
      .subscribe({

        next: () => {

          this.mensajeImagen =
            'Fotografía eliminada correctamente.';

          if (this.productoSeleccionado) {

            this.cargarGaleria(
              this.productoSeleccionado.idProducto
            );

            this.cargarImagenesPrincipales();

          }

        },

        error: (error) => {

          console.error('Error al eliminar fotografía:', error);

          this.errorImagen =
            error.error?.mensaje ||
            error.error?.message ||
            'No se pudo eliminar la fotografía.';

        }

      });

  }

  // ==========================================
  // OBTENER URL DE IMAGEN
  // ==========================================

  obtenerUrlImagen(
    ruta: string | null | undefined
  ): string {

    return this.productoService.obtenerUrlImagen(ruta);
  }

  // ==========================================
  // CERRAR MODAL
  // ==========================================

  cerrarModal(): void {

    if (
      this.guardando ||
      this.subiendoImagen ||
      this.guardandoOrden
    ) {
      return;
    }

    this.mostrarModal = false;
    this.productoSeleccionado = null;
    this.error = '';

    this.limpiarGaleria();

  }

  // ==========================================
  // LIMPIAR GALERÍA
  // ==========================================

  private limpiarGaleria(): void {

    this.imagenesProducto = [];
    this.archivoSeleccionado = null;

    this.limpiarVistaPrevia();

    this.nuevaImagenPrincipal = false;
    this.ordenNuevaImagen = 1;

    this.cargandoImagenes = false;
    this.subiendoImagen = false;

    this.imagenCambiandoPrincipalId = null;

    this.imagenArrastradaId = null;
    this.guardandoOrden = false;

    this.errorImagen = '';
    this.mensajeImagen = '';

  }

  // ==========================================
  // GUARDAR PRODUCTO
  // ==========================================

  guardarProducto(): void {

    if (this.guardando) {
      return;
    }

    if (this.subiendoImagen || this.guardandoOrden) {
      this.error =
        'Espera a que termine la operación de fotografías.';
      return;
    }

    const nombre = this.formulario.nombre.trim();
    const precio = Number(this.formulario.precio);

    const idCategoria = Number(
      this.formulario.categoria.idCategoria
    );

    if (nombre.length < 3) {
      this.error =
        'El nombre debe tener al menos 3 caracteres.';
      return;
    }

    if (!Number.isFinite(precio) || precio <= 0) {
      this.error =
        'El precio debe ser mayor que cero.';
      return;
    }

    if (!idCategoria) {
      this.error =
        'Debes seleccionar una categoría.';
      return;
    }

    const datos: ProductoRequest = {
      nombre,
      descripcion:
        this.formulario.descripcion?.trim() || null,
      precio,
      disponible: this.formulario.disponible,
      categoria: {
        idCategoria
      }
    };

    this.guardando = true;
    this.error = '';

    const peticion =
      this.editando && this.productoSeleccionado
        ? this.productoService.actualizarProducto(
            this.productoSeleccionado.idProducto,
            datos
          )
        : this.productoService.registrarProducto(datos);

    peticion.subscribe({

      next: () => {

        this.guardando = false;
        this.mostrarModal = false;

        this.mensaje = this.editando
          ? 'Producto actualizado correctamente.'
          : 'Producto registrado correctamente.';

        this.limpiarGaleria();

        this.listarProductos();

        this.mostrarMensajeTemporal();

      },

      error: (error) => {

        console.error('Error al guardar producto:', error);

        this.guardando = false;

        this.error =
          error.error?.mensaje ||
          error.error?.message ||
          'No se pudo guardar el producto.';

      }

    });
  }

  // ==========================================
  // CAMBIAR DISPONIBILIDAD
  // ==========================================

  cambiarDisponibilidad(producto: Producto): void {

    const nuevaDisponibilidad = !producto.disponible;

    this.productoService.cambiarDisponibilidad(
      producto.idProducto,
      nuevaDisponibilidad
    ).subscribe({

      next: () => {

        this.mensaje = nuevaDisponibilidad
          ? 'Producto activado correctamente.'
          : 'Producto desactivado correctamente.';

        this.listarProductos();

        this.mostrarMensajeTemporal();

      },

      error: (error) => {

        console.error(
          'Error al cambiar disponibilidad:',
          error
        );

        this.error =
          'No se pudo cambiar la disponibilidad.';

      }

    });
  }

  // ==========================================
  // MENSAJE TEMPORAL
  // ==========================================

  private mostrarMensajeTemporal(): void {

    if (this.temporizadorMensaje) {
      clearTimeout(this.temporizadorMensaje);
    }

    this.temporizadorMensaje = setTimeout(() => {
      this.mensaje = '';
    }, 4000);

  }

  // ==========================================
  // CONTADORES
  // ==========================================

  get totalProductos(): number {
    return this.productos.length;
  }

  get productosDisponibles(): number {
    return this.productos.filter(p => p.disponible).length;
  }

  get productosNoDisponibles(): number {
    return this.productos.filter(p => !p.disponible).length;
  }

  // ==========================================
  // FORMATO DE PRECIO
  // ==========================================

  formatoPrecio(precio: number): string {
    return Number(precio).toFixed(2);
  }

}
