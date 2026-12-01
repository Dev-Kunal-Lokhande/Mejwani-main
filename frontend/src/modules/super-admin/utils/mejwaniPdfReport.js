import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function drawMejwaniLogoDataUrl() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.roundRect(8, 8, 112, 112, 24);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(42, 34);
  ctx.lineTo(42, 58);
  ctx.moveTo(52, 34);
  ctx.lineTo(52, 58);
  ctx.moveTo(62, 34);
  ctx.lineTo(62, 58);
  ctx.moveTo(42, 58);
  ctx.quadraticCurveTo(52, 68, 62, 58);
  ctx.moveTo(52, 65);
  ctx.lineTo(52, 95);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(82, 46, 10, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(82, 60);
  ctx.lineTo(82, 95);
  ctx.stroke();

  return canvas.toDataURL('image/png');
}

function formatGeneratedTimestamp(date = new Date()) {
  const datePart = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
}

export function generateMejwaniPdfReport({
  platformName = 'Mejwani Command Center',
  reportTitle = 'Mejwani Report',
  reportType = 'General System Report',
  subtitle = '',
  columns = [],
  rows = [],
  fileName = 'Mejwani-Report.pdf',
}) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 28;
  const generatedAt = formatGeneratedTimestamp(new Date());
  const logoDataUrl = drawMejwaniLogoDataUrl();

  const drawPageChrome = (pageNumber, totalPages) => {
    doc.setDrawColor(249, 115, 22);
    doc.setLineWidth(1.5);
    doc.rect(14, 14, pageWidth - 28, pageHeight - 28);

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.rect(18, 18, pageWidth - 36, pageHeight - 36);

    const headerTop = 26;
    const headerHeight = 76;

    doc.setFillColor(255, 247, 237);
    doc.rect(margin, headerTop, pageWidth - margin * 2, headerHeight, 'F');

    doc.setDrawColor(254, 215, 170);
    doc.setLineWidth(0.8);
    doc.rect(margin, headerTop, pageWidth - margin * 2, headerHeight);

    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'PNG', margin + 10, headerTop + 12, 48, 48);
    }

    const textX = margin + 68;
    doc.setTextColor(234, 88, 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(platformName, textX, headerTop + 21);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.text(reportTitle, textX, headerTop + 40);

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Report Type: ${reportType}`, textX, headerTop + 56);

    if (subtitle) {
      doc.text(subtitle, textX, headerTop + 68);
    }

    const rightX = pageWidth - margin - 10;
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('GENERATED ON', rightX, headerTop + 20, { align: 'right' });

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(generatedAt, rightX, headerTop + 33, { align: 'right' });

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.text(`Total Records: ${rows.length}`, rightX, headerTop + 50, { align: 'right' });

    const footerY = pageHeight - 24;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.line(margin, footerY - 10, pageWidth - margin, footerY - 10);

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Mejwani Restaurant & Hotel Management System', margin, footerY);
    doc.text(`Page ${pageNumber} of ${totalPages}`, rightX, footerY, { align: 'right' });
  };

  autoTable(doc, {
    startY: 116,
    head: [columns],
    body: rows,
    margin: { top: 116, right: margin, bottom: 42, left: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [249, 115, 22],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: 7,
    },
    bodyStyles: {
      textColor: [30, 41, 59],
      fontSize: 8.5,
      cellPadding: 6.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    styles: {
      lineColor: [203, 213, 225],
      lineWidth: 0.5,
      overflow: 'linebreak',
    },
  });

  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    drawPageChrome(i, totalPages);
  }

  doc.save(fileName);
}