import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { generatePDF } from '../utils/pdfGenerator';
import { InventarioReport } from '../components/reports/InventarioReport';
import { VentasReport } from '../components/reports/VentasReport';
import { VentasPeriodoReport } from '../components/reports/VentasPeriodoReport';
import { ProductosVendidosReport } from '../components/reports/ProductosVendidosReport';
import { StockBajoReport } from '../components/reports/StockBajoReport';

export const Reportes = () => {
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  const handleGenerateReport = async (reportType: string) => {
    setIsGenerating(reportType);
    const loadingToast = toast.loading('Generando reporte...');

    try {
      // Esperar a que el elemento esté disponible y tenga contenido
      const elementId = `report-${reportType}`;
      let attempts = 0;
      const maxAttempts = 20;

      while (attempts < maxAttempts) {
        const element = document.getElementById(elementId);
        if (
          element &&
          element.textContent &&
          !element.textContent.includes('Cargando datos')
        ) {
          // Esperar un poco más para asegurar que el renderizado esté completo
          await new Promise((resolve) => setTimeout(resolve, 1000));
          await generatePDF(
            elementId,
            `reporte-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`,
          );
          toast.dismiss(loadingToast);
          toast.success('Reporte generado exitosamente');
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 300));
        attempts++;
      }

      if (attempts >= maxAttempts) {
        throw new Error('Timeout esperando datos del reporte');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage =
        error instanceof Error ? error.message : 'Error al generar el reporte';
      toast.error(errorMessage);
      console.error('Error generating report:', error);
    } finally {
      setIsGenerating(null);
    }
  };

  const reportButtons = [
    {
      id: 'inventario',
      title: 'Reporte de Inventario',
      description: 'Lista completa de productos con stock y precios',
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      id: 'ventas',
      title: 'Reporte de Ventas',
      description: 'Todas las ventas realizadas',
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      id: 'ventas-periodo',
      title: 'Ventas por Período',
      description: 'Ventas filtradas por rango de fechas',
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      id: 'productos-vendidos',
      title: 'Productos Más Vendidos',
      description: 'Ranking de productos con mayor cantidad vendida',
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          />
        </svg>
      ),
      color: 'bg-orange-500 hover:bg-orange-600',
    },
    {
      id: 'stock-bajo',
      title: 'Stock Bajo',
      description: 'Productos con stock por debajo del mínimo',
      icon: (
        <svg
          className="w-12 h-12"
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
      ),
      color: 'bg-red-500 hover:bg-red-600',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Reportes</h1>
        <p className="text-gray-600">
          Genera reportes en formato PDF de diferentes aspectos del negocio
        </p>
      </div>

      {/* Report Buttons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {reportButtons.map((report) => (
          <button
            key={report.id}
            onClick={() => handleGenerateReport(report.id)}
            disabled={isGenerating === report.id}
            className={`
              ${report.color}
              text-white p-8 rounded-lg shadow-lg
              transition-all duration-200
              transform hover:scale-105
              disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
              flex flex-col items-center justify-center
              min-h-[200px]
            `}
          >
            <div className="mb-4">{report.icon}</div>
            <h3 className="text-xl font-bold mb-2 text-center">
              {report.title}
            </h3>
            <p className="text-sm text-white/90 text-center">
              {report.description}
            </p>
            {isGenerating === report.id && (
              <div className="mt-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Report Components for PDF Generation - Rendered off-screen */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
        <InventarioReport id="report-inventario" />
        <VentasReport id="report-ventas" />
        <VentasPeriodoReport id="report-ventas-periodo" />
        <ProductosVendidosReport id="report-productos-vendidos" />
        <StockBajoReport id="report-stock-bajo" />
      </div>
    </div>
  );
};
