import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Genera un PDF a partir de un elemento HTML
 * @param elementId - ID del elemento HTML a convertir
 * @param filename - Nombre del archivo PDF
 * @param options - Opciones adicionales para la generación
 */
export const generatePDF = async (
  elementId: string,
  filename: string,
  options?: {
    format?: 'a4' | 'letter';
    orientation?: 'portrait' | 'landscape';
    margin?: number;
  },
): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found`);
  }

  // Opciones por defecto
  const {
    format = 'a4',
    orientation = 'portrait',
    margin = 10,
  } = options || {};

  try {
    // Convertir el elemento a canvas
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');

    // Calcular dimensiones
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    // Crear PDF
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format,
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    // Calcular dimensiones de la imagen en el PDF
    const widthRatio = (pdfWidth - margin * 2) / imgWidth;
    const heightRatio = (pdfHeight - margin * 2) / imgHeight;
    const ratio = Math.min(widthRatio, heightRatio);

    const imgWidthInPdf = imgWidth * ratio;
    const imgHeightInPdf = imgHeight * ratio;

    // Calcular posición centrada
    const xOffset = (pdfWidth - imgWidthInPdf) / 2;
    const yOffset = margin;

    // Si la imagen es más alta que una página, dividirla en múltiples páginas
    let heightLeft = imgHeightInPdf;
    let position = 0;

    pdf.addImage(
      imgData,
      'PNG',
      xOffset,
      yOffset,
      imgWidthInPdf,
      imgHeightInPdf,
    );
    heightLeft -= pdfHeight - margin * 2;

    while (heightLeft > 0) {
      position = heightLeft - imgHeightInPdf;
      pdf.addPage();
      pdf.addImage(
        imgData,
        'PNG',
        xOffset,
        position,
        imgWidthInPdf,
        imgHeightInPdf,
      );
      heightLeft -= pdfHeight - margin * 2;
    }

    // Guardar el PDF
    pdf.save(filename);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Error al generar el PDF');
  }
};
