import { useQuery } from '@tanstack/react-query';
import { productosAPI } from '../../services/api';

interface StockBajoReportProps {
  id: string;
}

export const StockBajoReport = ({ id }: StockBajoReportProps) => {
  const { data: productosData, isLoading } = useQuery({
    queryKey: ['stock-bajo-report'],
    queryFn: () =>
      productosAPI.getAll({ populate: '*', pagination: { pageSize: 10000 } }),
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

  const productos = productosData?.data || [];
  const productosStockBajo = productos.filter((p) => p.stock_actual < 10);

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
          Reporte de Stock Bajo
        </h1>
        <p style={{ color: '#4b5563' }}>
          Productos con stock menor a 10 unidades
        </p>
        <p style={{ color: '#4b5563', fontSize: '14px' }}>
          Generado el: {fechaGeneracion}
        </p>
      </div>

      {/* Stats Summary */}
      <div style={{ marginBottom: '32px' }}>
        <div
          style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            padding: '16px',
            borderRadius: '8px',
          }}
        >
          <p
            style={{
              fontSize: '14px',
              color: '#dc2626',
              fontWeight: '600',
              marginBottom: '4px',
            }}
          >
            Alerta de Stock
          </p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#991b1b' }}>
            {productosStockBajo.length} producto(s) requieren restock urgente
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
          Productos con Stock Bajo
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
                  padding: '8px 16px',
                  textAlign: 'left',
                  fontWeight: '600',
                }}
              >
                ID
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'left',
                  fontWeight: '600',
                }}
              >
                Nombre
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'left',
                  fontWeight: '600',
                }}
              >
                Categoría
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'right',
                  fontWeight: '600',
                }}
              >
                Stock Actual
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'right',
                  fontWeight: '600',
                }}
              >
                Precio Compra
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'right',
                  fontWeight: '600',
                }}
              >
                Precio Venta
              </th>
            </tr>
          </thead>
          <tbody>
            {productosStockBajo.length > 0 ? (
              productosStockBajo
                .sort((a, b) => a.stock_actual - b.stock_actual)
                .map((producto, index) => (
                  <tr
                    key={producto.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb',
                    }}
                  >
                    <td
                      style={{
                        border: '1px solid #d1d5db',
                        padding: '8px 16px',
                      }}
                    >
                      {producto.id}
                    </td>
                    <td
                      style={{
                        border: '1px solid #d1d5db',
                        padding: '8px 16px',
                        fontWeight: '500',
                      }}
                    >
                      {producto.Nombre}
                    </td>
                    <td
                      style={{
                        border: '1px solid #d1d5db',
                        padding: '8px 16px',
                      }}
                    >
                      {typeof producto.categoria === 'object'
                        ? producto.categoria?.nombre || 'N/A'
                        : 'N/A'}
                    </td>
                    <td
                      style={{
                        border: '1px solid #d1d5db',
                        padding: '8px 16px',
                        textAlign: 'right',
                      }}
                    >
                      <span style={{ fontWeight: 'bold', color: '#dc2626' }}>
                        {producto.stock_actual}
                      </span>
                    </td>
                    <td
                      style={{
                        border: '1px solid #d1d5db',
                        padding: '8px 16px',
                        textAlign: 'right',
                      }}
                    >
                      $
                      {producto.precio_compra.toLocaleString('es-MX', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td
                      style={{
                        border: '1px solid #d1d5db',
                        padding: '8px 16px',
                        textAlign: 'right',
                      }}
                    >
                      $
                      {producto.precio_venta.toLocaleString('es-MX', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    border: '1px solid #d1d5db',
                    padding: '16px',
                    textAlign: 'center',
                    color: '#6b7280',
                  }}
                >
                  No hay productos con stock bajo
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
