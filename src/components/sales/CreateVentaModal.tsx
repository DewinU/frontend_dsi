import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useCreateVenta } from '../../hooks/useVentas';
import { useProductos } from '../../hooks/useProductos';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface CreateVentaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DetalleVentaForm {
  producto: number;
  cantidad: number;
}

interface VentaFormData {
  fecha: string;
  detalles: DetalleVentaForm[];
}

export const CreateVentaModal = ({
  isOpen,
  onClose,
}: CreateVentaModalProps) => {
  const createVenta = useCreateVenta();
  const { data: productosData } = useProductos({ populate: 'categoria' });
  const [detalles, setDetalles] = useState<DetalleVentaForm[]>([
    { producto: 0, cantidad: 1 },
  ]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<VentaFormData>({
    defaultValues: {
      fecha: new Date().toISOString().split('T')[0],
      detalles: [{ producto: 0, cantidad: 1 }],
    },
  });

  useEffect(() => {
    if (isOpen) {
      const initialDetalles = [{ producto: 0, cantidad: 1 }];
      reset({
        fecha: new Date().toISOString().split('T')[0],
        detalles: initialDetalles,
      });
      // Reset detalles state when modal opens
      setDetalles(initialDetalles);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const addDetalle = () => {
    setDetalles([...detalles, { producto: 0, cantidad: 1 }]);
  };

  const removeDetalle = (index: number) => {
    setDetalles(detalles.filter((_, i) => i !== index));
  };

  const updateDetalle = (
    index: number,
    field: keyof DetalleVentaForm,
    value: number,
  ) => {
    const newDetalles = [...detalles];
    newDetalles[index] = { ...newDetalles[index], [field]: value };
    setDetalles(newDetalles);
  };

  const onSubmit = async (data: VentaFormData) => {
    // Validar que todos los detalles tengan producto seleccionado
    const detallesValidos = detalles.filter(
      (d) => d.producto > 0 && d.cantidad > 0,
    );

    if (detallesValidos.length === 0) {
      toast.error('Debe agregar al menos un producto a la venta');
      return;
    }

    const loadingToast = toast.loading('Registrando venta...');

    try {
      await createVenta.mutateAsync({
        fecha: data.fecha,
        productos: detallesValidos.map((d) => ({
          id: d.producto,
          cantidad: d.cantidad,
        })),
      });
      toast.dismiss(loadingToast);
      toast.success('Venta registrada exitosamente');
      onClose();
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage =
        error instanceof Error ? error.message : 'Error al registrar la venta';
      toast.error(errorMessage);
      console.error('Error creating venta:', error);
    }
  };

  const calcularTotal = () => {
    let total = 0;
    detalles.forEach((detalle) => {
      if (detalle.producto > 0) {
        const producto = productosData?.data.find(
          (p) => p.id === detalle.producto,
        );
        if (producto) {
          total += producto.precio_venta * detalle.cantidad;
        }
      }
    });
    return total;
  };

  if (!isOpen) return null;

  const productos =
    productosData?.data.filter((p) => p.estado && p.stock_actual > 0) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Registrar Venta
            </h2>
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

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Fecha"
              type="date"
              {...register('fecha', {
                required: 'La fecha es requerida',
              })}
              error={errors.fecha?.message}
            />

            {/* Detalles de Venta */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">
                  Productos
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDetalle}
                >
                  + Agregar Producto
                </Button>
              </div>

              <div className="space-y-3">
                {detalles.map((detalle, index) => {
                  const productoSeleccionado = productos.find(
                    (p) => p.id === detalle.producto,
                  );
                  const stockDisponible =
                    productoSeleccionado?.stock_actual || 0;

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-12 gap-3 p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="col-span-5">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Producto
                        </label>
                        <select
                          value={detalle.producto}
                          onChange={(e) =>
                            updateDetalle(
                              index,
                              'producto',
                              Number(e.target.value),
                            )
                          }
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                        >
                          <option value={0}>Seleccionar producto</option>
                          {productos.map((producto) => (
                            <option key={producto.id} value={producto.id}>
                              {producto.Nombre} - Stock: {producto.stock_actual}{' '}
                              - ${producto.precio_venta}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-3">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Cantidad
                        </label>
                        <Input
                          type="number"
                          min="1"
                          max={stockDisponible}
                          value={detalle.cantidad}
                          onChange={(e) =>
                            updateDetalle(
                              index,
                              'cantidad',
                              Math.max(
                                1,
                                Math.min(
                                  stockDisponible,
                                  Number(e.target.value),
                                ),
                              ),
                            )
                          }
                        />
                        {productoSeleccionado && (
                          <p className="text-xs text-gray-500 mt-1">
                            Stock: {stockDisponible}
                          </p>
                        )}
                      </div>
                      <div className="col-span-3">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Subtotal
                        </label>
                        <div className="px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
                          <span className="text-sm font-semibold text-gray-900">
                            $
                            {productoSeleccionado
                              ? (
                                  productoSeleccionado.precio_venta *
                                  detalle.cantidad
                                ).toLocaleString('es-MX', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })
                              : '0.00'}
                          </span>
                        </div>
                      </div>
                      <div className="col-span-1 flex items-end">
                        {detalles.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeDetalle(index)}
                            className="text-red-600 border-red-300 hover:bg-red-50"
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Total */}
            <div className="flex items-center justify-end pt-4 border-t border-gray-200">
              <div className="text-right">
                <p className="text-sm text-gray-600 mb-1">Total</p>
                <p className="text-2xl font-bold text-gray-900">
                  $
                  {calcularTotal().toLocaleString('es-MX', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={createVenta.isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={createVenta.isPending}
              >
                Registrar Venta
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
