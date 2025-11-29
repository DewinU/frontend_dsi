import { useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { themeAlpine } from 'ag-grid-community';
import toast from 'react-hot-toast';
import {
  useVentas,
  useCancelVenta,
  useDeleteVenta,
} from '../../hooks/useVentas';
import type { Venta } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { CancelVentaModal } from './CancelVentaModal';
import { ViewVentaModal } from './ViewVentaModal';

interface ActionCellRendererProps extends ICellRendererParams<Venta> {
  onView: (venta: Venta) => void;
  onCancel: (venta: Venta) => void;
  onDelete: (venta: Venta) => void;
}

const ActionCellRenderer = ({
  data,
  onView,
  onCancel,
  onDelete,
}: ActionCellRendererProps) => {
  if (!data) return null;

  return (
    <div className="flex items-center gap-2 h-full w-full">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onView(data)}
        className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-400 hover:text-indigo-700 shrink-0 transition-colors"
      >
        Ver
      </Button>
      {!data.cancelada && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onCancel(data)}
          className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-400 hover:text-rose-700 shrink-0 transition-colors"
        >
          Cancelar
        </Button>
      )}
      {/* <Button
        variant="outline"
        size="sm"
        onClick={() => onDelete(data)}
        className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-400 hover:text-rose-700 shrink-0 transition-colors"
      >
        Eliminar
      </Button> */}
    </div>
  );
};

export const VentasTable = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingVenta, setViewingVenta] = useState<Venta | null>(null);
  const [cancelingVenta, setCancelingVenta] = useState<Venta | null>(null);
  const [deletingVenta, setDeletingVenta] = useState<Venta | null>(null);

  const { data, isLoading, error } = useVentas({
    populate: 'detalle_ventas.producto',
    sort: 'createdAt:desc',
  });
  const cancelVenta = useCancelVenta();
  const deleteVenta = useDeleteVenta();

  // Filter ventas by date or total (client-side filtering)
  const filteredVentas = () => {
    if (!data?.data) return [];

    if (!searchTerm.trim()) {
      return data.data;
    }

    const searchLower = searchTerm.toLowerCase().trim();
    return data.data.filter((venta) => {
      const fecha = venta.fecha
        ? new Date(venta.fecha).toLocaleDateString()
        : '';
      const total = venta.total?.toString() || '';
      return (
        fecha.includes(searchLower) ||
        total.includes(searchLower) ||
        venta.id.toString().includes(searchLower)
      );
    });
  };

  const columnDefs: ColDef<Venta>[] = [
    {
      field: 'id',
      headerName: 'Consecutivo',
      width: 150,
      flex: 1,
      sortable: true,
      filter: false,
      cellStyle: { textAlign: 'center' },
    },
    {
      field: 'fecha',
      headerName: 'Fecha',
      flex: 1.5,
      minWidth: 200,
      sortable: true,
      filter: false,
      valueGetter: (params) => {
        // Usar fecha si está disponible, sino usar createdAt
        return params.data?.fecha || params.data?.createdAt;
      },
      valueFormatter: (params) => {
        if (!params.value) return '';
        const date = new Date(params.value);
        return date.toLocaleString('es-MX', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });
      },
    },
    {
      field: 'total',
      headerName: 'Total',
      flex: 1,
      minWidth: 140,
      sortable: true,
      filter: false,
      cellStyle: { textAlign: 'right', fontWeight: '500' },
      valueFormatter: (params) => {
        if (params.value == null) return '';
        return `$${Number(params.value).toLocaleString('es-MX', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      },
    },
    {
      field: 'cancelada',
      headerName: 'Estado',
      width: 120,
      sortable: true,
      filter: false,
      cellStyle: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      },
      cellRenderer: (params: ICellRendererParams<Venta>) => {
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${
              params.value
                ? 'bg-red-100 text-red-800'
                : 'bg-green-100 text-green-800'
            }`}
          >
            {params.value ? 'Cancelada' : 'Activa'}
          </span>
        );
      },
    },
    {
      headerName: 'Acciones',
      width: 280,
      sortable: false,
      filter: false,
      cellStyle: { display: 'flex', alignItems: 'center' },
      cellRenderer: ActionCellRenderer,
      cellRendererParams: {
        onView: (venta: Venta) => setViewingVenta(venta),
        onCancel: (venta: Venta) => setCancelingVenta(venta),
      },
      pinned: 'right',
    },
  ];

  const defaultColDef: ColDef = {
    resizable: true,
    floatingFilter: false,
    filter: false,
    suppressHeaderMenuButton: true,
    cellStyle: { display: 'flex', alignItems: 'center' },
  };

  const handleCancelConfirm = async () => {
    if (!cancelingVenta) return;

    const loadingToast = toast.loading('Cancelando venta...');

    try {
      await cancelVenta.mutateAsync(cancelingVenta.id);
      toast.dismiss(loadingToast);
      toast.success('Venta cancelada exitosamente');
      setCancelingVenta(null);
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage =
        error instanceof Error ? error.message : 'Error al cancelar la venta';
      toast.error(errorMessage);
      console.error('Error canceling venta:', error);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingVenta) return;

    const loadingToast = toast.loading('Eliminando venta...');

    try {
      await deleteVenta.mutateAsync(deletingVenta.documentId);
      toast.dismiss(loadingToast);
      toast.success('Venta eliminada exitosamente');
      setDeletingVenta(null);
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage =
        error instanceof Error ? error.message : 'Error al eliminar la venta';
      toast.error(errorMessage);
      console.error('Error deleting venta:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        Error al cargar las ventas:{' '}
        {error instanceof Error ? error.message : 'Error desconocido'}
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Search Input */}
      <div className="mb-4">
        <Input
          type="text"
          placeholder="Buscar por ID, fecha o total..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          icon={
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          }
        />
      </div>

      {/* AG-Grid Table */}
      <div className="w-full" style={{ height: '600px' }}>
        <AgGridReact<Venta>
          theme={themeAlpine}
          rowData={filteredVentas()}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          animateRows={true}
          suppressCellFocus={true}
          suppressMenuHide={true}
          enableCellTextSelection={true}
          ensureDomOrder={true}
          rowHeight={60}
          headerHeight={45}
          getRowStyle={(params) => {
            if (
              params.node.rowIndex !== null &&
              params.node.rowIndex % 2 === 0
            ) {
              return { backgroundColor: '#fafafa' };
            }
            return { backgroundColor: '#ffffff' };
          }}
        />
      </div>

      {/* View Modal */}
      {viewingVenta && (
        <ViewVentaModal
          venta={viewingVenta}
          isOpen={!!viewingVenta}
          onClose={() => setViewingVenta(null)}
        />
      )}

      {/* Cancel Confirmation Modal */}
      {cancelingVenta && (
        <CancelVentaModal
          venta={cancelingVenta}
          isOpen={!!cancelingVenta}
          onConfirm={handleCancelConfirm}
          onCancel={() => setCancelingVenta(null)}
          isCanceling={cancelVenta.isPending}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingVenta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDeletingVenta(null)}
          />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
                <svg
                  className="w-6 h-6 text-red-600"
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
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  ¿Estás seguro?
                </h3>
                <p className="text-gray-600">
                  ¿Estás seguro de que deseas eliminar la venta{' '}
                  <span className="font-semibold text-gray-900">
                    #{deletingVenta.id}
                  </span>
                  ? Esta acción no se puede deshacer.
                </p>
              </div>
              <div className="flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDeletingVenta(null)}
                  disabled={deleteVenta.isPending}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleDeleteConfirm}
                  isLoading={deleteVenta.isPending}
                  className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
                >
                  Eliminar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
