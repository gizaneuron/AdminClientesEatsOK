import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Client, Product } from '../types';

// Convertir data URL a Blob
const dataURLtoBlob = (dataURL: string): Blob => {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

// Descargar una imagen individual
export const downloadImage = async (imageUrl: string, filename: string) => {
  try {
    let blob: Blob;

    if (imageUrl.startsWith('data:')) {
      blob = dataURLtoBlob(imageUrl);
    } else {
      const response = await fetch(imageUrl);
      blob = await response.blob();
    }

    saveAs(blob, `${filename}.jpg`);
  } catch (error) {
    console.error('Error downloading image:', error);
  }
};

// Descargar todas las imágenes de un producto como ZIP
export const downloadProductImages = async (productName: string, images: string[]) => {
  if (images.length === 0) return;

  const zip = new JSZip();

  try {
    for (let i = 0; i < images.length; i++) {
      let blob: Blob;

      if (images[i].startsWith('data:')) {
        blob = dataURLtoBlob(images[i]);
      } else {
        const response = await fetch(images[i]);
        blob = await response.blob();
      }

      zip.file(`${productName}_${i + 1}.jpg`, blob);
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `${productName}_imagenes.zip`);
  } catch (error) {
    console.error('Error creating zip:', error);
  }
};

// Descargar todas las imágenes de todos los productos de un cliente
export const downloadAllClientImages = async (client: Client) => {
  const zip = new JSZip();

  try {
    for (const product of client.products) {
      if (product.images && product.images.length > 0) {
        const productFolder = zip.folder(product.name || 'Sin nombre');

        for (let i = 0; i < product.images.length; i++) {
          let blob: Blob;

          if (product.images[i].startsWith('data:')) {
            blob = dataURLtoBlob(product.images[i]);
          } else {
            const response = await fetch(product.images[i]);
            blob = await response.blob();
          }

          productFolder?.file(`${product.name}_${i + 1}.jpg`, blob);
        }
      }
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `${client.name}_todas_imagenes.zip`);
  } catch (error) {
    console.error('Error creating client zip:', error);
  }
};

// Generar PDF con todos los productos del cliente
export const generateClientPDF = (client: Client) => {
  const doc = new jsPDF();
  let yPosition = 20;
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;
  const margin = 20;
  const lineHeight = 6;
  const maxWidth = pageWidth - (margin * 2);

  // Función auxiliar para verificar si necesita nueva página
  const checkNewPage = (requiredSpace: number = 30) => {
    if (yPosition > pageHeight - requiredSpace) {
      doc.addPage();
      yPosition = 20;
      return true;
    }
    return false;
  };

  // Función auxiliar para texto multilínea
  const addMultilineText = (text: string, x: number, fontSize: number = 10) => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth - (x - margin));
    lines.forEach((line: string) => {
      checkNewPage();
      doc.text(line, x, yPosition);
      yPosition += lineHeight;
    });
  };

  // Título del documento
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(client.name, margin, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Estado: ${client.status}`, margin, yPosition);
  yPosition += 7;

  doc.setFontSize(12);
  doc.text(`Total de productos: ${client.products.length}`, margin, yPosition);
  yPosition += 12;

  // Línea separadora
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 10;

  // Iterar sobre todos los productos
  client.products.forEach((product, index) => {
    checkNewPage(60);

    // Número y nombre del producto
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${product.name || 'Sin nombre'}`, margin, yPosition);
    yPosition += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    // Categoría
    if (product.category) {
      doc.setFont('helvetica', 'bold');
      doc.text('Categoría:', margin + 5, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(product.category, margin + 30, yPosition);
      yPosition += lineHeight;
    }

    // Presentación (antes subcategoría)
    const presentation = product.presentation || product.subcategory;
    if (presentation) {
      checkNewPage();
      doc.setFont('helvetica', 'bold');
      doc.text('Presentación:', margin + 5, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(presentation, margin + 35, yPosition);
      yPosition += lineHeight;
    }

    // Descripción
    if (product.description) {
      checkNewPage();
      doc.setFont('helvetica', 'bold');
      doc.text('Descripción:', margin + 5, yPosition);
      yPosition += lineHeight;
      doc.setFont('helvetica', 'normal');
      addMultilineText(product.description, margin + 10);
    }

    // Precio base
    checkNewPage();
    doc.setFont('helvetica', 'bold');
    doc.text('Precio base:', margin + 5, yPosition);
    doc.setFont('helvetica', 'normal');
    const price = product.price !== undefined ? product.price : product.base_price;
    doc.text(`$${price?.toFixed(2) || '0.00'}`, margin + 30, yPosition);
    yPosition += lineHeight;

    // Notas
    if (product.notes) {
      checkNewPage();
      doc.setFont('helvetica', 'bold');
      doc.text('Notas:', margin + 5, yPosition);
      yPosition += lineHeight;
      doc.setFont('helvetica', 'normal');
      addMultilineText(product.notes, margin + 10);
    }

    // ¿Qué debo seleccionar? (Requerido)
    if (product.requiredSelections && product.requiredSelections.length > 0) {
      checkNewPage();
      doc.setFont('helvetica', 'bold');
      doc.text('¿Qué debo seleccionar? (Requerido):', margin + 5, yPosition);
      yPosition += lineHeight;
      doc.setFont('helvetica', 'normal');

      product.requiredSelections.forEach(sel => {
        checkNewPage();
        doc.text(`• ${sel}`, margin + 10, yPosition);
        yPosition += lineHeight;
      });
    }

    // ¿Qué es opcional?
    if (product.optionalSelections && product.optionalSelections.length > 0) {
      checkNewPage();
      doc.setFont('helvetica', 'bold');
      doc.text('¿Qué es opcional?:', margin + 5, yPosition);
      yPosition += lineHeight;
      doc.setFont('helvetica', 'normal');

      product.optionalSelections.forEach(sel => {
        checkNewPage();
        doc.text(`• ${sel}`, margin + 10, yPosition);
        yPosition += lineHeight;
      });
    }

    // Adicionales (Extras)
    if (product.extras && product.extras.length > 0) {
      checkNewPage();
      doc.setFont('helvetica', 'bold');
      doc.text('Adicionales:', margin + 5, yPosition);
      yPosition += lineHeight;
      doc.setFont('helvetica', 'normal');

      product.extras.forEach(extra => {
        checkNewPage();
        doc.text(`• ${extra.name}: $${extra.price.toFixed(2)}`, margin + 10, yPosition);
        yPosition += lineHeight;
      });
    }

    // Estatus del producto
    checkNewPage();
    doc.setFont('helvetica', 'bold');
    doc.text('Estatus:', margin + 5, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(product.status, margin + 25, yPosition);
    yPosition += lineHeight + 5;

    // Línea separadora entre productos
    if (index < client.products.length - 1) {
      checkNewPage(20);
      doc.setLineWidth(0.3);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;
    }
  });

  // Guardar PDF con el nombre del cliente
  doc.save(`${client.name}_productos.pdf`);
};
