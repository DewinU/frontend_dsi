// API Types
export interface Producto {
  id: number;
  documentId: string; // Strapi v5 uses documentId for create, update, delete operations
  Nombre: string;
  descripcion?: any;
  precio_compra: number;
  precio_venta: number;
  estado: boolean;
  fecha_creacion: string;
  fecha_actualizacion: string;
  stock_actual: number;
  categoria?: Categoria;
  detalle_venta?: DetalleVenta;
}

export interface Categoria {
  id: number;
  nombre?: string;
  descripcion?: string;
  productos?: Producto[];
}

export interface Inventario {
  id: number;
  producto?: Producto;
  cantidad_movida: number;
  fecha_movimiento?: string;
  descripcion_mov: string;
}

export interface Venta {
  id: number;
  documentId: string;
  fecha: string;
  total: number;
  cancelada: boolean;
  detalle_ventas?: DetalleVenta[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DetalleVenta {
  id: number;
  documentId?: string;
  producto?: Producto | number;
  cantidad: number;
  precio_unitario: number;
  subtotal?: number;
  venta?: Venta | number;
}

// Strapi Response Types
export interface StrapiResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiCollectionResponse<T> {
  data: T[];
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

// Auth Types
export interface LoginCredentials {
  identifier: string; // username or email
  password: string;
}

export interface AuthResponse {
  jwt: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
}

export interface User {
  id: number;
  username: string;
  email: string;
}

// Dashboard Stats Types
export interface InventoryStats {
  totalProductos: number;
  stockBajo: number;
  valorTotal: number;
  categorias: number;
}
