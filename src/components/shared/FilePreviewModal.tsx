import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  History,
  Image as ImageIcon,
  MessageSquare,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { DocumentItem, DocumentStatus } from '../../types';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';
import { DocumentStatusBadge } from './StatusBadge';
import { downloadSampleDocument } from '../../utils/exportUtils';

interface FilePreviewModalProps {
  document: DocumentItem | null;
  onClose: () => void;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ document: doc, onClose }) => {
  const { language, employees, projects, reviewDocument } = useApp();
  const [comment, setComment] = useState('');

  if (!doc) return null;

  const isAr = language === 'ar';
  const uploader = employees.find((e) => e.id === doc.uploadedById);
  const reviewer = doc.reviewerId ? employees.find((e) => e.id === doc.reviewerId) : null;
  const project = doc.projectId ? projects.find((p) => p.id === doc.projectId) : null;

  const handleDecision = (status: DocumentStatus) => {
    const defaultMsg =
      status === 'approved'
        ? isAr
          ? 'تمت المراجعة والاعتماد الفني.'
          : 'Technically reviewed and approved.'
        : status === 'rejected'
          ? isAr
            ? 'مرفوض — يرجى مراجعة الملاحظات الهندسية.'
            : 'Rejected — please review engineering notes.'
          : isAr
            ? 'يحتاج إلى تعديل وإعادة الرفع.'
            : 'Needs revision and resubmission.';

    reviewDocument(doc.id, status, comment.trim() || defaultMsg);
    setComment('');
  };

  const renderPreviewSurface = () => {
    if (doc.previewDataUrl && (doc.fileFormat === 'JPG' || doc.fileFormat === 'PNG')) {
      return (
        <div className="bg-slate-900 rounded-lg p-3 flex items-center justify-center max-h-[340px] overflow-hidden">
          <img
            src={doc.previewDataUrl}
            alt={isAr ? doc.nameAr : doc.nameEn}
            referrerPolicy="no-referrer"
            className="max-h-[310px] object-contain rounded"
          />
        </div>
      );
    }

    if (doc.fileFormat === 'DWG') {
      return (
        <div className="bg-[#0B1F3A] text-blue-100 rounded-lg p-5 border border-slate-700">
          <div className="flex items-center justify-between text-xs text-blue-300 mb-3">
            <span className="font-mono">{doc.fileName}</span>
            <span>{isAr ? 'معاينة مخطط هندسي CAD تجريبية' : 'Simulated CAD Blueprint Preview'}</span>
          </div>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-52 border border-blue-400/25 rounded bg-[#071529]"
          >
            <defs>
              <pattern id="cadGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="rgba(96, 165, 250, 0.12)"
                  strokeWidth="0.6"
                />
              </pattern>
            </defs>
            <rect width="600" height="240" fill="url(#cadGrid)" />
            <rect x="60" y="35" width="220" height="150" fill="none" stroke="#60A5FA" strokeWidth="1.5" />
            <rect x="280" y="55" width="240" height="130" fill="none" stroke="#93C5FD" strokeWidth="1.5" />
            <line x1="60" y1="110" x2="280" y2="110" stroke="#38BDF8" strokeDasharray="5 3" strokeWidth="1" />
            <line x1="170" y1="35" x2="170" y2="185" stroke="#38BDF8" strokeDasharray="5 3" strokeWidth="1" />
            <circle cx="400" cy="120" r="38" fill="none" stroke="#D4AF37" strokeWidth="1.2" />
            <line x1="350" y1="120" x2="450" y2="120" stroke="#D4AF37" strokeWidth="0.8" />
            <text x="74" y="56" fill="#93C5FD" fontSize="10" fontFamily="monospace">
              AXIS A-1 · ELEV +14.50m
            </text>
            <text x="295" y="76" fill="#BFDBFE" fontSize="10" fontFamily="monospace">
              SECTOR B · {doc.version}
            </text>
            <text x="60" y="212" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              JIBAL FARAN CONSULTING · CAD PREVIEW ({doc.fileSize})
            </text>
          </svg>
        </div>
      );
    }

    if (doc.fileFormat === 'JPG' || doc.fileFormat === 'PNG') {
      return (
        <div className="bg-slate-900 text-slate-200 rounded-lg p-6 border border-slate-700 flex flex-col items-center justify-center min-h-[220px]">
          <ImageIcon className="w-10 h-10 text-[#C59B4E] mb-2" />
          <p className="text-sm font-medium">{isAr ? doc.nameAr : doc.nameEn}</p>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {doc.fileName} · {doc.fileSize}
          </p>
        </div>
      );
    }

    return (
      <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md p-6 shadow-sm max-w-xl mx-auto">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3 mb-4">
            <div>
              <p className="text-xs font-semibold text-[#0B1F3A] dark:text-blue-300">
                {isAr
                  ? 'شركة جبال فاران للاستشارات الهندسية والمهنية'
                  : 'JIBAL FARAN ENGINEERING & CONSULTING'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 font-mono">{doc.fileName}</p>
            </div>
            {doc.fileFormat === 'XLSX' ? (
              <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            ) : doc.fileFormat === 'DOCX' ? (
              <FileCode2 className="w-6 h-6 text-blue-600" />
            ) : (
              <FileText className="w-6 h-6 text-red-600" />
            )}
          </div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
            {isAr ? doc.nameAr : doc.nameEn}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            {isAr ? doc.descriptionAr : doc.descriptionEn}
          </p>
          <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-3 rounded">
            <div>
              <span className="font-medium">{isAr ? 'الإصدار:' : 'Version:'}</span>{' '}
              <span className="font-mono">{doc.version}</span>
            </div>
            <div>
              <span className="font-medium">{isAr ? 'الصيغة:' : 'Format:'}</span>{' '}
              <span className="font-mono">{doc.fileFormat}</span>
            </div>
            <div>
              <span className="font-medium">{isAr ? 'تاريخ الرفع:' : 'Uploaded:'}</span>{' '}
              <span className="tabular-nums">{doc.uploadedAt}</span>
            </div>
            <div>
              <span className="font-medium">{isAr ? 'الحجم:' : 'Size:'}</span>{' '}
              <span className="tabular-nums">{doc.fileSize}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Modal
      isOpen={!!doc}
      onClose={onClose}
      title={isAr ? doc.nameAr : doc.nameEn}
      subtitle={`${doc.fileName} · ${doc.fileFormat} · ${doc.fileSize} · ${doc.version}`}
      maxWidthClass="max-w-4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={() =>
              downloadSampleDocument(
                doc.fileName,
                isAr ? doc.nameAr : doc.nameEn,
                isAr ? doc.descriptionAr : doc.descriptionEn,
                language,
                doc.previewDataUrl
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{isAr ? 'تنزيل ملف المعاينة' : 'Download Sample'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#132F54] transition-colors"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {renderPreviewSurface()}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Metadata & Version History */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {isAr ? 'بيانات المستند وسجل الإصدارات' : 'Document Metadata & Versions'}
              </span>
              <DocumentStatusBadge status={doc.status} lang={language} />
            </div>
            <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">{isAr ? 'النوع:' : 'Type:'}</span>
                <span>{isAr ? doc.documentTypeAr : doc.documentTypeEn}</span>
              </div>
              {project && (
                <div className="flex justify-between">
                  <span className="text-slate-500">{isAr ? 'المشروع:' : 'Project:'}</span>
                  <span>{isAr ? project.nameAr : project.nameEn}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">{isAr ? 'رافع الملف:' : 'Uploaded by:'}</span>
                <span>{uploader ? (isAr ? uploader.fullNameAr : uploader.fullNameEn) : '-'}</span>
              </div>
              {reviewer && (
                <div className="flex justify-between">
                  <span className="text-slate-500">{isAr ? 'المراجع:' : 'Reviewer:'}</span>
                  <span>{isAr ? reviewer.fullNameAr : reviewer.fullNameEn}</span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                <History className="w-3.5 h-3.5" />
                <span>{isAr ? 'سجل الإصدارات' : 'Version History'}</span>
              </div>
              <div className="space-y-2 max-h-28 overflow-y-auto">
                {doc.versions.map((v) => (
                  <div
                    key={v.version}
                    className="flex items-center justify-between text-[11px] bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 rounded"
                  >
                    <div>
                      <span className="font-mono font-semibold text-[#1D4E89] dark:text-blue-400">
                        {v.version}
                      </span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {isAr ? v.notesAr : v.notesEn}
                      </span>
                    </div>
                    <span className="text-slate-400 tabular-nums">{v.uploadedAt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Approval Decision Panel */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <MessageSquare className="w-3.5 h-3.5 text-[#A67C37]" />
              <span>{isAr ? 'لوحة المراجعة والاعتماد' : 'Review & Approval Panel'}</span>
            </div>

            {doc.reviewComment && (
              <div className="text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded p-2.5 text-slate-700 dark:text-slate-300">
                <span className="font-medium text-slate-500 block mb-0.5">
                  {isAr ? 'آخر ملاحظة مراجعة:' : 'Latest review comment:'}
                </span>
                {doc.reviewComment}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'إضافة ملاحظة أو تعليق مراجعة' : 'Add review note or comment'}
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  isAr
                    ? 'اكتب ملاحظات المراجعة الفنية أو التعديلات المطلوبة...'
                    : 'Enter technical review feedback or requested changes...'
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1D4E89]/30"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDecision('approved')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'اعتماد المستند' : 'Approve'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDecision('needs_revision')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? 'طلب تعديل' : 'Request Revision'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDecision('rejected')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{isAr ? 'رفض' : 'Reject'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
