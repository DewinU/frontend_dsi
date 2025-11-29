import { useQuery } from '@tanstack/react-query';
import { ventasAPI } from '../../services/api';

interface VentasReportProps {
  id: string;
}

export const VentasReport = ({ id }: VentasReportProps) => {
  const { data: ventasData, isLoading } = useQuery({
    queryKey: ['ventas-report'],
    queryFn: () =>
      ventasAPI.getAll({
        populate: 'detalle_ventas.producto',
        pagination: { pageSize: 10000 },
        sort: 'createdAt:desc',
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
  const totalIngresos = ventasActivas.reduce((sum, v) => sum + v.total, 0);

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
          Reporte de Ventas
        </h1>
        <p style={{ color: '#4b5563' }}>Generado el: {fechaGeneracion}</p>
      </div>

      {/* Stats Summary */}
      <div
        style={{
          marginBottom: '32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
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
          <p style={{ fontSize: '14px', color: '#4b5563' }}>Total Ventas</p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>
            {ventasActivas.length}
          </p>
        </div>
        <div
          style={{
            backgroundColor: '#f9fafb',
            padding: '16px',
            borderRadius: '8px',
          }}
        >
          <p style={{ fontSize: '14px', color: '#4b5563' }}>Ingresos Totales</p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>
            $
            {totalIngresos.toLocaleString('es-MX', {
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
          <p style={{ fontSize: '14px', color: '#4b5563' }}>
            Ventas Canceladas
          </p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc2626' }}>
            {ventas.filter((v) => v.cancelada).length}
          </p>
        </div>
      </div>

      {/* Sales Table */}
      <div style={{ marginBottom: '16px' }}>
        <h2
          style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '16px',
          }}
        >
          Lista de Ventas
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
                  textAlign: 'left',
                  fontWeight: '600',
                }}
              >
                ID
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 12px',
                  textAlign: 'left',
                  fontWeight: '600',
                }}
              >
                Fecha
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 12px',
                  textAlign: 'right',
                  fontWeight: '600',
                }}
              >
                Total
              </th>
              <th
                style={{
                  border: '1px solid #d1d5db',
                  padding: '8px 12px',
                  textAlign: 'center',
                  fontWeight: '600',
                }}
              >
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {ventasActivas.map((venta, index) => {
              const fecha = new Date(venta.fecha);
              return (
                <tr
                  key={venta.id}
                  style={{
                    backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb',
                  }}
                >
                  <td
                    style={{ border: '1px solid #d1d5db', padding: '8px 12px' }}
                  >
                    {venta.id}
                  </td>
                  <td
                    style={{ border: '1px solid #d1d5db', padding: '8px 12px' }}
                  >
                    {fecha.toLocaleDateString('es-MX')}{' '}
                    {fecha.toLocaleTimeString('es-MX', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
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
                    {venta.total.toLocaleString('es-MX', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td
                    style={{
                      border: '1px solid #d1d5db',
                      padding: '8px 12px',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ color: '#16a34a', fontWeight: '600' }}>
                      Activa
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
