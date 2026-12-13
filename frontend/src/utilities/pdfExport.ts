import type { EmergencyAnalysisResult } from '../types/emergency';
import { formatDateTime } from './formatters';

const PAGE_WIDTH_PX = 1190;
const PAGE_HEIGHT_PX = 1684;
const MARGIN_X = 76;
const CONTENT_WIDTH = PAGE_WIDTH_PX - MARGIN_X * 2;
const PAGE_WIDTH_PT = 595.28;
const PAGE_HEIGHT_PT = 841.89;

interface PdfLine {
  text: string;
  font: string;
  color: string;
  lineHeight: number;
  spaceBefore?: number;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function buildReportLines(report: EmergencyAnalysisResult): PdfLine[] {
  const bodyFont = '24px "Noto Sans Devanagari", "Kohinoor Devanagari", system-ui, -apple-system, sans-serif';
  const boldFont = 'bold 25px "Noto Sans Devanagari", "Kohinoor Devanagari", system-ui, -apple-system, sans-serif';
  const headingFont = 'bold 28px "Noto Sans Devanagari", "Kohinoor Devanagari", system-ui, -apple-system, sans-serif';
  const smallFont = '20px "Noto Sans Devanagari", "Kohinoor Devanagari", system-ui, -apple-system, sans-serif';

  const lines: PdfLine[] = [];

  const addSection = (title: string, items: string[], bullet = '• ') => {
    lines.push({ text: title, font: headingFont, color: '#0B1528', lineHeight: 36, spaceBefore: 24 });
    for (const item of items) {
      lines.push({ text: `${bullet}${item}`, font: bodyFont, color: '#1E293B', lineHeight: 32, spaceBefore: 4 });
    }
  };

  lines.push({
    text: report.incidentTitle,
    font: 'bold 34px "Noto Sans Devanagari", "Kohinoor Devanagari", system-ui, -apple-system, sans-serif',
    color: '#0B1528',
    lineHeight: 44,
    spaceBefore: 12,
  });
  lines.push({
    text: `Reference ID: ${report.id}  |  Created: ${formatDateTime(report.createdAt)}`,
    font: smallFont,
    color: '#475569',
    lineHeight: 28,
    spaceBefore: 6,
  });
  lines.push({
    text: `Category: ${report.classification}  |  Urgency: ${report.urgency}  |  Status: ${report.assessmentStatus}`,
    font: boldFont,
    color: report.urgency === 'Critical' || report.urgency === 'High' ? '#B91C1C' : '#0F172A',
    lineHeight: 34,
    spaceBefore: 6,
  });
  lines.push({
    text: `Location: ${report.locationProvided ?? 'Not specified'}  |  Language: ${report.language === 'hi' ? 'Hindi' : 'English'}`,
    font: smallFont,
    color: '#334155',
    lineHeight: 28,
    spaceBefore: 4,
  });

  addSection('Situation Summary', [report.situationSummary], '');
  addSection('User-Reported Facts', report.reportedFacts);
  addSection('Evidence Observations', report.observations);
  addSection('AI Inferences (Not Confirmed Facts)', report.aiInferences);
  addSection('Potential Risks', report.potentialRisks);
  addSection('Immediate Safety Precautions', report.immediateSafetyPrecautions);

  lines.push({
    text: 'Prioritized Action Plan',
    font: headingFont,
    color: '#0B1528',
    lineHeight: 36,
    spaceBefore: 24,
  });
  report.actionPlan.forEach((step, idx) => {
    lines.push({
      text: `${idx + 1}. ${step}`,
      font: bodyFont,
      color: '#1E293B',
      lineHeight: 32,
      spaceBefore: 4,
    });
  });

  if (report.matchedVerifiedResources.length > 0) {
    addSection(
      'Verified Emergency Resources (India)',
      report.matchedVerifiedResources.map(
        (res) =>
          `${res.serviceName} — Call: ${res.contactNumber} (${res.coverageArea}) | Source: ${res.sourceUrl}`,
      ),
    );
  }

  addSection('Missing Information', report.missingInformation, '? ');
  addSection('Unverified Claims & Uncertainties', report.uncertaintiesAndClaims, '! ');
  addSection('AI Report Disclaimer', [report.safetyNotice], '');

  return lines;
}

function renderReportToJpegPages(report: EmergencyAnalysisResult): Uint8Array[] | null {
  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = PAGE_WIDTH_PX;
  probeCanvas.height = PAGE_HEIGHT_PX;
  const ctx = probeCanvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  const startNewPage = (pageNum: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_WIDTH_PX;
    canvas.height = PAGE_HEIGHT_PX;
    const pageCtx = canvas.getContext('2d');
    if (!pageCtx) {
      return null;
    }
    pageCtx.fillStyle = '#FFFFFF';
    pageCtx.fillRect(0, 0, PAGE_WIDTH_PX, PAGE_HEIGHT_PX);

    // Header band
    pageCtx.fillStyle = '#0B1528';
    pageCtx.fillRect(0, 0, PAGE_WIDTH_PX, 108);
    pageCtx.fillStyle = '#EF4444';
    pageCtx.fillRect(0, 108, PAGE_WIDTH_PX, 6);

    pageCtx.fillStyle = '#FFFFFF';
    pageCtx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    pageCtx.fillText('RescueAI — Structured Emergency Brief', MARGIN_X, 56);
    pageCtx.fillStyle = '#CBD5E1';
    pageCtx.font = '20px system-ui, -apple-system, sans-serif';
    pageCtx.fillText(`Model: ${report.modelUsed}   |   Page ${pageNum}`, MARGIN_X, 88);

    return { canvas, pageCtx };
  };

  const pages: HTMLCanvasElement[] = [];
  let pageNum = 1;
  let current = startNewPage(pageNum);
  if (!current) {
    return null;
  }
  pages.push(current.canvas);
  let cursorY = 152;

  const logicalLines = buildReportLines(report);

  for (const item of logicalLines) {
    current.pageCtx.font = item.font;
    const wrapped = wrapText(current.pageCtx, item.text, CONTENT_WIDTH);
    cursorY += item.spaceBefore ?? 0;

    for (const line of wrapped) {
      if (cursorY + item.lineHeight > PAGE_HEIGHT_PX - 80) {
        pageNum += 1;
        const nextPage = startNewPage(pageNum);
        if (!nextPage) {
          return null;
        }
        current = nextPage;
        pages.push(current.canvas);
        cursorY = 152;
        current.pageCtx.font = item.font;
      }
      current.pageCtx.fillStyle = item.color;
      current.pageCtx.fillText(line, MARGIN_X, cursorY);
      cursorY += item.lineHeight;
    }
  }

  return pages.map((canvas) => {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const base64 = dataUrl.split(',')[1] ?? '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  });
}

function buildPdfFromJpegs(jpegPages: Uint8Array[]): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let currentOffset = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    currentOffset += bytes.length;
  };
  const pushStr = (str: string) => pushBytes(encoder.encode(str));

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const objects: Array<() => void> = [];
  const pageCount = jpegPages.length;
  // Obj 1: Catalog, Obj 2: Pages
  // For each page i (0..pageCount-1):
  //   Page obj = 3 + i*3
  //   Content obj = 4 + i*3
  //   Image obj = 5 + i*3
  const pageObjIds = Array.from({ length: pageCount }, (_, i) => 3 + i * 3);

  objects.push(() => {
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  });

  objects.push(() => {
    const kids = pageObjIds.map((id) => `${id} 0 R`).join(' ');
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [ ${kids} ] /Count ${pageCount} >>\nendobj\n`);
  });

  jpegPages.forEach((jpegBytes, i) => {
    const pageId = 3 + i * 3;
    const contentId = 4 + i * 3;
    const imageId = 5 + i * 3;
    const contentStream = `q\n${PAGE_WIDTH_PT} 0 0 ${PAGE_HEIGHT_PT} 0 0 cm\n/Im0 Do\nQ\n`;

    objects.push(() => {
      pushStr(
        `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH_PT} ${PAGE_HEIGHT_PT}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
      );
    });

    objects.push(() => {
      pushStr(
        `${contentId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`,
      );
    });

    objects.push(() => {
      pushStr(
        `${imageId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${PAGE_WIDTH_PX} /Height ${PAGE_HEIGHT_PX} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
      );
      pushBytes(jpegBytes);
      pushStr('\nendstream\nendobj\n');
    });
  });

  objects.forEach((writeObj, index) => {
    offsets[index + 1] = currentOffset;
    writeObj();
  });

  const xrefStart = currentOffset;
  pushStr(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (let i = 1; i <= objects.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`,
  );

  const totalLength = chunks.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const part of chunks) {
    result.set(part, pos);
    pos += part.length;
  }
  return result;
}

function buildFallbackTextPdf(report: EmergencyAnalysisResult): Uint8Array {
  const safeAscii = (val: string) => val.replace(/[^\x20-\x7E]/g, '?').replace(/[()\\]/g, '');
  const streamText = `BT\n/F1 12 Tf\n50 760 Td\n(RescueAI Emergency Brief - ${safeAscii(report.id)}) Tj\n0 -20 Td\n(Category: ${safeAscii(report.classification)} | Urgency: ${safeAscii(report.urgency)}) Tj\nET\n`;
  const pdf = `%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>endobj\n4 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\n5 0 obj<< /Length ${streamText.length} >>stream\n${streamText}endstream\nendobj\nxref\n0 6\n0000000000 65535 f \ntrailer<< /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF`;
  return new TextEncoder().encode(pdf);
}

/**
 * Generates a Hindi-capable multi-page PDF Blob for the structured emergency report.
 */
export function generateReportPdfBlob(report: EmergencyAnalysisResult): Blob {
  const jpegPages = renderReportToJpegPages(report);
  const pdfBytes =
    jpegPages && jpegPages.length > 0
      ? buildPdfFromJpegs(jpegPages)
      : buildFallbackTextPdf(report);

  const bufferCopy = new Uint8Array(pdfBytes.length);
  bufferCopy.set(pdfBytes);
  return new Blob([bufferCopy.buffer], { type: 'application/pdf' });
}
