import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FreightQuote, FreightRatesConfig } from '../types';

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateString;
  }
}

export function generateQuotePDF(
  quote: FreightQuote,
  config: FreightRatesConfig,
  autoDownload: boolean = true
): { doc: jsPDF; pdfBlob: Blob; dataUrl: string } {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Theme colors (#FF6460 as primary brand color)
  const primaryColor: [number, number, number] = [255, 100, 96]; // #FF6460
  const primaryDark: [number, number, number] = [225, 75, 72];
  const darkTextColor: [number, number, number] = [30, 41, 59];   // Slate 800
  const lightBg: [number, number, number] = [254, 248, 248];      // Soft warm tint
  const lightGray: [number, number, number] = [248, 250, 252];    // Slate 50
  const borderGray: [number, number, number] = [226, 232, 240];   // Slate 200

  // 1. Header Banner & Branding with #FF6460
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Decorative Accent line
  doc.setFillColor(...primaryDark);
  doc.rect(0, 28, pageWidth, 2, 'F');

  // Company Name in Header: "CALCULADORA DE FRETE"
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text((config.companyName || 'CALCULADORA DE FRETE').toUpperCase(), 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(255, 240, 240);
  doc.text('Cálculo Oficial de Custos de Envio', 14, 22);

  // Document Badge on top-right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('COTAÇÃO DE FRETE', pageWidth - 14, 14, { align: 'right' });
  doc.setFontSize(9);
  doc.setTextColor(255, 235, 235);
  doc.text(`Nº ${quote.code}`, pageWidth - 14, 21, { align: 'right' });

  // 2. Quote Summary Header (Issue date, status)
  let currentY = 38;

  // Box background for summary info
  doc.setFillColor(...lightGray);
  doc.setDrawColor(...borderGray);
  doc.roundedRect(14, currentY, pageWidth - 28, 14, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkTextColor);
  doc.text('Data de Emissão:', 18, currentY + 9);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(quote.createdAt), 48, currentY + 9);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkTextColor);
  doc.text('Status:', 110, currentY + 9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    quote.status === 'aprovado' ? 'Aprovado' :
    quote.status === 'em_transito' ? 'Em Transporte / Rota' :
    quote.status === 'entregue' ? 'Carga Entregue' :
    'Cotação Gerada',
    124,
    currentY + 9
  );

  currentY += 20;

  // 3. Store & Seller Details + Route Details (Two Columns)
  const colWidth = (pageWidth - 32) / 2;
  const boxHeight = 35;

  // Left Box: Dados da Loja e Vendedor
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...borderGray);
  doc.roundedRect(14, currentY, colWidth, boxHeight, 2, 2, 'D');

  doc.setFillColor(254, 242, 242); // Coral tinted light header
  doc.rect(14, currentY, colWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...primaryDark);
  doc.text('DADOS DA LOJA & VENDEDOR', 18, currentY + 5);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkTextColor);
  doc.text('Nome da Loja:', 18, currentY + 15);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.storeName || 'Não informado', 44, currentY + 15);

  doc.setFont('helvetica', 'bold');
  doc.text('Vendedor:', 18, currentY + 25);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.sellerName || 'Não informado', 38, currentY + 25);

  // Right Box: Rota & Variáveis de Cálculo
  const rightX = 14 + colWidth + 4;
  doc.setDrawColor(...borderGray);
  doc.roundedRect(rightX, currentY, colWidth, boxHeight, 2, 2, 'D');

  doc.setFillColor(254, 242, 242);
  doc.rect(rightX, currentY, colWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...primaryDark);
  doc.text('DESTINO & DADOS DA CARGA', rightX + 4, currentY + 5);

  // Line 1: Destino
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkTextColor);
  doc.text('Destino:', rightX + 4, currentY + 14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryDark);
  doc.text(`${quote.locationName} (${quote.locationState})`, rightX + 20, currentY + 14);

  // Line 2: Peso Declarado
  doc.setTextColor(...darkTextColor);
  doc.setFont('helvetica', 'bold');
  doc.text('Peso Declarado:', rightX + 4, currentY + 21);
  doc.setFont('helvetica', 'normal');
  doc.text(`${quote.weightKg.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} Kg`, rightX + 32, currentY + 21);

  // Line 3: Valor da Nota Fiscal
  doc.setFont('helvetica', 'bold');
  doc.text('Valor da Nota:', rightX + 4, currentY + 28);
  doc.setFont('helvetica', 'normal');
  doc.text(formatCurrency(quote.invoiceValue), rightX + 28, currentY + 28);

  currentY += boxHeight + 6;

  // 4. Financial Breakdown Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...primaryDark);
  doc.text('DISCRIMINAÇÃO DETALHADA DAS TAXAS E VALORES', 14, currentY);
  currentY += 3;

  const tableData = [
    [
      `Taxa de Peso (${formatCurrency(config.ratePerKg)} / Kg)`,
      `${quote.weightKg.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} Kg`,
      `${formatCurrency(config.ratePerKg)} / Kg`,
      formatCurrency(quote.weightCost),
    ],
    [
      `Taxa de Nota Fiscal (${config.invoiceRatePercent.toFixed(1)}% s/ NF)`,
      formatCurrency(quote.invoiceValue),
      `${config.invoiceRatePercent.toFixed(2)}% s/ NF`,
      formatCurrency(quote.invoiceCost),
    ],
    [
      'Frete Base Regional / Destino',
      `${quote.locationName} - ${quote.locationState}`,
      `Praça ${quote.locationState}`,
      formatCurrency(quote.baseFreightCost),
    ],
  ];

  autoTable(doc, {
    startY: currentY,
    head: [['Descrição do Componente do Frete', 'Base de Cálculo', 'Alíquota / Parâmetro', 'Valor (R$)']],
    body: tableData,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 3.5,
      textColor: darkTextColor,
      lineColor: borderGray,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: 42 },
      2: { cellWidth: 42 },
      3: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
    },
  });

  // Position after table
  const finalTableY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY || currentY + 45;
  currentY = finalTableY + 4;

  // Total Summary Box Highlight with #FF6460
  doc.setFillColor(...primaryColor);
  doc.roundedRect(pageWidth - 95, currentY, 81, 20, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('VALOR TOTAL DO FRETE', pageWidth - 90, currentY + 7);

  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(formatCurrency(quote.totalCost), pageWidth - 18, currentY + 14, { align: 'right' });

  currentY += 28;

  // 5. Terms, Conditions & Observations Box
  const termsBoxHeight = 36;
  doc.setFillColor(...lightGray);
  doc.setDrawColor(...borderGray);
  doc.roundedRect(14, currentY, pageWidth - 28, termsBoxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...primaryDark);
  doc.text('TERMOS E CONDIÇÕES OPERACIONAIS', 18, currentY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);

  // Calculate parameterization: Valor Total do frete / Peso da carga em KG
  const paramCalculo = quote.weightKg > 0
    ? (quote.totalCost / quote.weightKg).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
    : '0,00';

  const bulletPoints = [
    '• A mercadoria deve estar acompanhada da Nota Fiscal Eletrônica correspondente.',
    `• O cálculo contempla taxa de peso de ${formatCurrency(config.ratePerKg)}/Kg e seguro/taxa de nota de ${config.invoiceRatePercent}% sobre o valor declarado.`,
    `• A parametrização deste frete deverá ser = ${paramCalculo}`,
  ];

  let bulletY = currentY + 12;
  bulletPoints.forEach((bp) => {
    doc.text(bp, 18, bulletY);
    bulletY += 4.8;
  });

  if (quote.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkTextColor);
    doc.text(`Observações: ${quote.notes}`, 18, bulletY + 1);
  }

  // 6. Clean Bottom Note without contact information
  const docBottomY = 275;
  doc.setDrawColor(...borderGray);
  doc.line(14, docBottomY, pageWidth - 14, docBottomY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...primaryDark);
  doc.text('Calculadora de Frete - Sistema de Gestão e Cálculo de Envios', 14, docBottomY + 6);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Documento gerado eletronicamente em ${formatDate(new Date().toISOString())} • ID Cotação: ${quote.code}`, pageWidth - 14, docBottomY + 6, { align: 'right' });

  // Output
  const pdfBlob = doc.output('blob');
  const dataUrl = doc.output('datauristring');

  if (autoDownload) {
    const filename = `Cotacao_Frete_${quote.code}_${quote.locationState}.pdf`;
    doc.save(filename);
  }

  return { doc, pdfBlob, dataUrl };
}
