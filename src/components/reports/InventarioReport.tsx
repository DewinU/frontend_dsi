import { useQuery } from '@tanstack/react-query';
import { productosAPI, inventoryAPI } from '../../services/api';

interface InventarioReportProps {
  id: string;
}

export const InventarioReport = ({ id }: InventarioReportProps) => {
  const { data: productos, isLoading: isLoadingProductos } = useQuery({
    queryKey: ['productos-report'],
    queryFn: () =>
      productosAPI.getAll({ populate: '*', pagination: { pageSize: 10000 } }),
  });

  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ['inventory-stats-report'],
    queryFn: () => inventoryAPI.getStats(),
  });

  if (isLoadingProductos || isLoadingStats) {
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
          Reporte de Inventario
        </h1>
        <p style={{ color: '#4b5563' }}>Generado el: {fechaGeneracion}</p>
      </div>

      {/* Stats Summary */}
      {stats && (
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
              Total Productos
            </p>
            <p
              style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}
            >
              {stats.totalProductos}
            </p>
          </div>
          <div
            style={{
              backgroundColor: '#f9fafb',
              padding: '16px',
              borderRadius: '8px',
            }}
          >
            <p style={{ fontSize: '14px', color: '#4b5563' }}>Valor Total</p>
            <p
              style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}
            >
              $
              {stats.valorTotal.toLocaleString('es-MX', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div
            style={{
              backgroundColor: '#f9fafb',
              padding: '16px',
              borderRadius: '8px',
            }}
          >
            <p style={{ fontSize: '14px', color: '#4b5563' }}>Stock Bajo</p>
            <p
              style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc2626' }}
            >
              {stats.stockBajo}
            </p>
          </div>
          <div
            style={{
              backgroundColor: '#f9fafb',
              padding: '16px',
              borderRadius: '8px',
            }}
          >
            <p style={{ fontSize: '14px', color: '#4b5563' }}>Categorías</p>
            <p
              style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}
            >
              {stats.categorias}
            </p>
          </div>
        </div>
      )}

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
          Lista de Productos
        </h2>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            border: '1px solid #d1d5db',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6' }}>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'left',
                  fontSize: '14px',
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
                  fontSize: '14px',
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
                  fontSize: '14px',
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
                  fontSize: '14px',
                  fontWeight: '600',
                }}
              >
                Stock
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'right',
                  fontSize: '14px',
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
                  fontSize: '14px',
                  fontWeight: '600',
                }}
              >
                Precio Venta
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  textAlign: 'center',
                  fontSize: '14px',
                  fontWeight: '600',
                }}
              >
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {productos?.data.map((producto, index) => (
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
                    fontSize: '14px',
                  }}
                >
                  {producto.id}
                </td>
                <td
                  style={{
                    border: '1px solid #d1d5db',
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: '500',
                  }}
                >
                  {producto.Nombre}
                </td>
                <td
                  style={{
                    border: '1px solid #d1d5db',
                    padding: '8px 16px',
                    fontSize: '14px',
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
                    fontSize: '14px',
                    textAlign: 'right',
                  }}
                >
                  {producto.stock_actual}
                </td>
                <td
                  style={{
                    border: '1px solid #d1d5db',
                    padding: '8px 16px',
                    fontSize: '14px',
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
                    fontSize: '14px',
                    textAlign: 'right',
                  }}
                >
                  $
                  {producto.precio_venta.toLocaleString('es-MX', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td
                  style={{
                    border: '1px solid #d1d5db',
                    padding: '8px 16px',
                    fontSize: '14px',
                    textAlign: 'center',
                  }}
                >
                  {producto.estado ? (
                    <span style={{ color: '#16a34a', fontWeight: '600' }}>
                      Activo
                    </span>
                  ) : (
                    <span style={{ color: '#dc2626', fontWeight: '600' }}>
                      Inactivo
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
