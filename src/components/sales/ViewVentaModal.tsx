import { Button } from '../ui/Button';
import type { Venta, DetalleVenta, Producto } from '../../types';

interface ViewVentaModalProps {
  venta: Venta;
  isOpen: boolean;
  onClose: () => void;
}

export const ViewVentaModal = ({
  venta,
  isOpen,
  onClose,
}: ViewVentaModalProps) => {
  if (!isOpen) return null;

  const detalles = venta.detalle_ventas || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Venta #{venta.id}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {venta.createdAt
                  ? new Date(venta.createdAt).toLocaleString('es-MX', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })
                  : 'Fecha no disponible'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Estado */}
          <div className="mb-6">
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                venta.cancelada
                  ? 'bg-red-100 text-red-800'
                  : 'bg-green-100 text-green-800'
              }`}
            >
              {venta.cancelada ? 'Cancelada' : 'Activa'}
            </span>
          </div>

          {/* Detalles de Venta */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Productos
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase border-b">
                      Producto
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase border-b">
                      Cantidad
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-700 uppercase border-b">
                      Precio Unitario
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-700 uppercase border-b">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {detalles.length > 0 ? (
                    detalles.map((detalle: DetalleVenta, index: number) => {
                      const producto =
                        typeof detalle.producto === 'object'
                          ? (detalle.producto as Producto)
                          : null;
                      const productoId =
                        typeof detalle.producto === 'number'
                          ? detalle.producto
                          : producto?.id;
                      const subtotal =
                        Number(detalle.precio_unitario) * detalle.cantidad;

                      return (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {producto?.Nombre ||
                              `Producto #${productoId || 'N/A'}`}
                          </td>
                          <td className="px-4 py-3 text-sm text-center text-gray-700">
                            {detalle.cantidad}
                          </td>
                          <td className="px-4 py-3 text-sm text-right text-gray-700">
                            $
                            {Number(detalle.precio_unitario).toLocaleString(
                              'es-MX',
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                            $
                            {subtotal.toLocaleString('es-MX', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        No hay productos en esta venta
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50">
                    <td
                      colSpan={3}
                      className="px-4 py-3 text-right text-sm font-semibold text-gray-900"
                    >
                      Total:
                    </td>
                    <td className="px-4 py-3 text-right text-lg font-bold text-gray-900">
                      $
                      {venta.total
                        ? Number(venta.total).toLocaleString('es-MX', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : '0.00'}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
