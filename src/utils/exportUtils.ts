import { Language } from '../types';

/**
 * Generates and downloads a UTF-8 BOM CSV file compatible with Microsoft Excel (including Arabic text).
 */
export function exportToExcelCSV(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
    '\r\n'
  );

  // Add UTF-8 BOM so Excel renders Arabic characters accurately
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a simulated local text/JSON summary file for sample documents.
 */
export function downloadSampleDocument(
  fileName: string,
  title: string,
  description: string,
  lang: Language,
  previewDataUrl?: string
): void {
  if (previewDataUrl) {
    const link = document.createElement('a');
    link.href = previewDataUrl;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const content =
    lang === 'ar'
      ? `شركة جبال فاران للاستشارات الهندسية والمهنية\nنموذج مستند تجريبي للمعاينة\n====================================\nاسم الملف: ${fileName}\nالعنوان: ${title}\nالوصف: ${description}\nملاحظة: هذا ملف معاينة تجريبي من المرحلة الأولى (واجهة أمامية فقط).\n`
      : `Jibal Faran Engineering & Professional Consulting Co.\nPrototype Demonstration Document\n====================================\nFile: ${fileName}\nTitle: ${title}\nDescription: ${description}\nNote: Simulated frontend-only preview artifact.\n`;

  const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${fileName}.txt`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
