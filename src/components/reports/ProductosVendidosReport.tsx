import { useQuery } from '@tanstack/react-query';
import { ventasAPI } from '../../services/api';

interface ProductosVendidosReportProps {
  id: string;
}

interface ProductoVendido {
  productoId: number;
  nombre: string;
  cantidadTotal: number;
  ingresosTotal: number;
}

export const ProductosVendidosReport = ({
  id,
}: ProductosVendidosReportProps) => {
  const { data: ventasData, isLoading } = useQuery({
    queryKey: ['productos-vendidos-report'],
    queryFn: () =>
      ventasAPI.getAll({
        populate: 'detalle_ventas.producto',
        pagination: { pageSize: 10000 },
      }),
  });

  if (isLoading) {
    return (
      <div
        id={id}
        style={{
          padding: '32px',
          backgroundColor: '#ffffff',
          width: '210mm',
          minHeight: '297mm',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '256px',
          }}
        >
          <div style={{ color: '#6b7280' }}>Cargando datos del reporte...</div>
        </div>
      </div>
    );
  }

  const ventas = ventasData?.data || [];
  const ventasActivas = ventas.filter((v) => !v.cancelada);

  // Calcular productos más vendidos
  const productosMap = new Map<number, ProductoVendido>();

  ventasActivas.forEach((venta) => {
    if (venta.detalle_ventas && Array.isArray(venta.detalle_ventas)) {
      venta.detalle_ventas.forEach((detalle: any) => {
        const producto = detalle.producto;
        if (producto && typeof producto === 'object') {
          const productoId = producto.id;
          const nombre = producto.Nombre || 'Producto desconocido';
          const cantidad = detalle.cantidad || 0;
          const subtotal = (detalle.precio_unitario || 0) * cantidad;

          if (productosMap.has(productoId)) {
            const existente = productosMap.get(productoId)!;
            existente.cantidadTotal += cantidad;
            existente.ingresosTotal += subtotal;
          } else {
            productosMap.set(productoId, {
              productoId,
              nombre,
              cantidadTotal: cantidad,
              ingresosTotal: subtotal,
            });
          }
        }
      });
    }
  });

  const productosVendidos = Array.from(productosMap.values())
    .sort((a, b) => b.cantidadTotal - a.cantidadTotal)
    .slice(0, 50); // Top 50 productos

  const fechaGeneracion = new Date().toLocaleString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      id={id}
      style={{
        padding: '32px',
        backgroundColor: '#ffffff',
        width: '210mm',
        minHeight: '297mm',
      }}
    >
      {/* Header */}
      <div
        style={{
          marginBottom: '32px',
          borderBottom: '2px solid #d1d5db',
          paddingBottom: '16px',
        }}
      >
        <h1
          style={{
            fontSize: '30px',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '8px',
          }}
        >
          Productos Más Vendidos
        </h1>
        <p style={{ color: '#4b5563' }}>Generado el: {fechaGeneracion}</p>
      </div>

      {/* Stats Summary */}
      <div
        style={{
          marginBottom: '32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: '#f9fafb',
            padding: '16px',
            borderRadius: '8px',
          }}
        >
          <p style={{ fontSize: '14px', color: '#4b5563' }}>
            Total Productos Vendidos
          </p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>
            {productosVendidos.length}
          </p>
        </div>
        <div
          style={{
            backgroundColor: '#f9fafb',
            padding: '16px',
            borderRadius: '8px',
          }}
        >
          <p style={{ fontSize: '14px', color: '#4b5563' }}>
            Total Unidades Vendidas
          </p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>
            {productosVendidos
              .reduce((sum, p) => sum + p.cantidadTotal, 0)
              .toLocaleString()}
          </p>
        </div>
      </div>

      {/* Products Table */}
      <div style={{ marginBottom: '16px' }}>
        <h2
          style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '16px',
          }}
        >
          Ranking de Productos
        </h2>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: '1px solid #d1d5db',
            fontSize: '14px',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6' }}>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 12px',
                  textAlign: 'center',
                  fontWeight: '600',
                }}
              >
                #
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 12px',
                  textAlign: 'left',
                  fontWeight: '600',
                }}
              >
                Producto
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 12px',
                  textAlign: 'right',
                  fontWeight: '600',
                }}
              >
                Cantidad Vendida
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 12px',
                  textAlign: 'right',
                  fontWeight: '600',
                }}
              >
                Ingresos
              </th>
            </tr>
          </thead>
          <tbody>
            {productosVendidos.length > 0 ? (
              productosVendidos.map((producto, index) => (
                <tr
                  key={producto.productoId}
                  style={{
                    backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb',
                  }}
                >
                  <td
                    style={{
                      border: '1px solid #d1d5db',
                      padding: '8px 12px',
                      textAlign: 'center',
                      fontWeight: '600',
                    }}
                  >
                    {index + 1}
                  </td>
                  <td
                    style={{
                      border: '1px solid #d1d5db',
                      padding: '8px 12px',
                      fontWeight: '500',
                    }}
                  >
                    {producto.nombre}
                  </td>
                  <td
                    style={{
                      border: '1px solid #d1d5db',
                      padding: '8px 12px',
                      textAlign: 'right',
                    }}
                  >
                    {producto.cantidadTotal.toLocaleString()}
                  </td>
                  <td
                    style={{
                      border: '1px solid #d1d5db',
                      padding: '8px 12px',
                      textAlign: 'right',
                      fontWeight: '500',
                    }}
                  >
                    $
                    {producto.ingresosTotal.toLocaleString('es-MX', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    border: '1px solid #d1d5db',
                    padding: '12px',
                    textAlign: 'center',
                    color: '#6b7280',
                  }}
                >
                  No hay productos vendidos registrados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
