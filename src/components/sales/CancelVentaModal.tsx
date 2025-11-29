import { Button } from '../ui/Button';
import type { Venta } from '../../types';

interface CancelVentaModalProps {
  venta: Venta;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isCanceling?: boolean;
}

export const CancelVentaModal = ({
  venta,
  isOpen,
  onConfirm,
  onCancel,
  isCanceling = false,
}: CancelVentaModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="p-6">
          {/* Icon */}
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-orange-100 rounded-full">
            <svg
              className="w-6 h-6 text-orange-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          {/* Content */}
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              ¿Cancelar venta?
            </h3>
            <p className="text-gray-600 mb-2">
              ¿Estás seguro de que deseas cancelar la venta{' '}
              <span className="font-semibold text-gray-900">#{venta.id}</span>?
            </p>
            <p className="text-sm text-gray-500">
              Esta acción restaurará el stock de los productos vendidos.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isCanceling}
            >
              No, mantener
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={onConfirm}
              isLoading={isCanceling}
              className="bg-orange-600 hover:bg-orange-700 focus:ring-orange-500"
            >
              Sí, cancelar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
