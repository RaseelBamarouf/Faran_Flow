import React from 'react';
import { Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';

interface PrintReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headers: string[];
  rows: Array<Array<string | number>>;
  summaryItems?: Array<{ label: string; value: string | number }>;
}

export const PrintReportModal: React.FC<PrintReportModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  headers,
  rows,
  summaryItems,
}) => {
  const { language, settings } = useApp();
  const isAr = language === 'ar';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAr ? 'معاينة التقرير للطباعة / التصدير PDF' : 'Print / PDF Export Preview'}
      subtitle={title}
      maxWidthClass="max-w-4xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D]"
          >
            <Printer className="w-4 h-4" />
            <span>{isAr ? 'طباعة / حفظ كـ PDF' : 'Print / Save as PDF'}</span>
          </button>
        </div>
      }
    >
      <div className="bg-white text-slate-900 border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-base font-bold text-[#0B1F3A]">
              {isAr ? settings.companyNameAr : settings.companyNameEn}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAr ? settings.companyAddressAr : settings.companyAddressEn}
            </p>
          </div>
          <div className="text-end">
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>

        {summaryItems && summaryItems.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {summaryItems.map((item, idx) => (
              <div key={idx} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                <p className="text-[11px] text-slate-500">{item.label}</p>
                <p className="text-base font-bold text-[#0B1F3A] tabular-nums mt-0.5">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#0B1F3A] text-white">
                {headers.map((h, i) => (
                  <th key={i} className="px-3 py-2 text-start font-medium border border-[#0B1F3A]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-3 py-2 border border-slate-200 text-slate-700 tabular-nums"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-3">
          {isAr
            ? 'تقرير ناتج عن نموذج نظام إدارة المشاريع — بيانات تجريبية للعرض.'
            : 'Generated from Jibal Faran PMS Frontend Prototype — Demonstration Data.'}
        </p>
      </div>
    </Modal>
  );
};
