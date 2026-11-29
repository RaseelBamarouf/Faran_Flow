import React, { useEffect, useState } from 'react';
import { AlertCircle, Info, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArchiveSection, CompanyArchiveCategory, DocumentStatus, FileFormat } from '../../types';
import { COMPANY_CATEGORY_LABELS, UI_STRINGS, tLabel } from '../../i18n/translations';
import { Modal } from '../shared/Modal';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProjectId?: string;
  defaultFolderId?: string;
  defaultSection?: ArchiveSection;
}

export const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  isOpen,
  onClose,
  defaultProjectId,
  defaultFolderId,
  defaultSection = 'project',
}) => {
  const { language, projects, folders, settings, addDocument } = useApp();
  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [section, setSection] = useState<ArchiveSection>(defaultSection);
  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || '');
  const [companyCategory, setCompanyCategory] = useState<CompanyArchiveCategory>('contracts');
  const [folderId, setFolderId] = useState(defaultFolderId || '');
  const [nameAr, setNameAr] = useState('');
  const [documentTypeAr, setDocumentTypeAr] = useState(
    settings.customDocumentCategoriesAr[0] || 'مستند فني'
  );
  const [fileName, setFileName] = useState('');
  const [fileFormat, setFileFormat] = useState<FileFormat>('PDF');
  const [fileSize, setFileSize] = useState('1.4 MB');
  const [version, setVersion] = useState('v1.0');
  const [status, setStatus] = useState<DocumentStatus>('under_review');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | undefined>(undefined);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSection(defaultSection);
    setProjectId(defaultProjectId || projects[0]?.id || '');
    setNameAr('');
    setFileName('');
    setDescriptionAr('');
    setPreviewDataUrl(undefined);
    setVersion('v1.0');
    setStatus('under_review');
  }, [isOpen, defaultProjectId, defaultSection, projects]);

  const availableFolders = folders.filter((f) =>
    section === 'company' ? f.section === 'company' : f.section === 'project' && f.projectId === projectId
  );

  useEffect(() => {
    if (defaultFolderId && availableFolders.some((f) => f.id === defaultFolderId)) {
      setFolderId(defaultFolderId);
    } else if (availableFolders.length > 0 && !availableFolders.some((f) => f.id === folderId)) {
      setFolderId(availableFolders[0].id);
    }
  }, [section, projectId, availableFolders.length]);

  const processFile = (file: File) => {
    setFileName(file.name);
    if (!nameAr.trim()) {
      setNameAr(file.name.replace(/\.[^/.]+$/, ''));
    }
    const ext = (file.name.split('.').pop() || 'PDF').toUpperCase();
    const allowed: FileFormat[] = ['PDF', 'DOCX', 'XLSX', 'JPG', 'PNG', 'DWG'];
    const fmt: FileFormat = allowed.includes(ext as FileFormat) ? (ext as FileFormat) : 'PDF';
    setFileFormat(fmt);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);

    if (fmt === 'JPG' || fmt === 'PNG') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPreviewDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewDataUrl(undefined);
    }
  };

  const handleSubmit = () => {
    if (!nameAr.trim()) {
      setError(isAr ? 'عنوان المستند مطلوب' : 'Document title is required');
      return;
    }
    const finalFileName =
      fileName.trim() || `${nameAr.trim().replace(/\s+/g, '_')}.${fileFormat.toLowerCase()}`;

    addDocument({
      nameAr: nameAr.trim(),
      nameEn: nameAr.trim(),
      fileName: finalFileName,
      section,
      folderId: folderId || availableFolders[0]?.id || '',
      projectId: section === 'project' ? projectId : undefined,
      companyCategory: section === 'company' ? companyCategory : undefined,
      documentTypeAr,
      documentTypeEn: documentTypeAr,
      fileFormat,
      fileSize,
      uploadedById: settings.currentEmployeeId,
      version,
      status,
      descriptionAr: descriptionAr.trim() || (isAr ? 'مستند مرفوع عبر النموذج الأولي.' : 'Uploaded via prototype.'),
      descriptionEn: descriptionAr.trim() || 'Uploaded via prototype.',
      previewDataUrl,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAr ? 'رفع مستند جديد إلى الأرشيف' : 'Upload Document to Archive'}
      subtitle={isAr ? 'الصيغ المدعومة: PDF, DOCX, XLSX, JPG, PNG, DWG' : 'Supported: PDF, DOCX, XLSX, JPG, PNG, DWG'}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D]"
          >
            {isAr ? 'رفع وحفظ في الأرشيف' : 'Upload & Save'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 text-[11px] text-[#1D4E89] dark:text-blue-300">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{ui.prototypeStorageNote}</span>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Drag and Drop Area */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) processFile(f);
          }}
          className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
            dragOver
              ? 'border-[#1D4E89] bg-blue-50/50 dark:bg-blue-950/20'
              : 'border-slate-300 dark:border-slate-700 hover:border-[#1D4E89]'
          }`}
        >
          <Upload className="w-7 h-7 text-[#1D4E89] dark:text-blue-400 mb-2" />
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {fileName
              ? `${fileName} (${fileFormat} · ${fileSize})`
              : isAr
                ? 'اسحب وأفلت الملف هنا أو انقر لاختيار ملف من جهازك'
                : 'Drag and drop file here or click to browse'}
          </span>
          <span className="text-[11px] text-slate-500 mt-1">
            PDF · DOCX · XLSX · JPG · PNG · DWG
          </span>
          <input
            type="file"
            accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,.dwg"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) processFile(f);
            }}
            className="hidden"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'القسم' : 'Archive Section'}
            </label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value as ArchiveSection)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="project">{isAr ? 'أرشيف المشاريع' : 'Project Archive'}</option>
              <option value="company">{isAr ? 'أرشيف الشركة العام' : 'Company Archive'}</option>
            </select>
          </div>

          {section === 'project' ? (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'المشروع' : 'Project'}
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {isAr ? p.nameAr : p.nameEn}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تصنيف أرشيف الشركة' : 'Company Category'}
              </label>
              <select
                value={companyCategory}
                onChange={(e) => setCompanyCategory(e.target.value as CompanyArchiveCategory)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {(Object.keys(COMPANY_CATEGORY_LABELS) as CompanyArchiveCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {tLabel(COMPANY_CATEGORY_LABELS[k], language)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'المجلد المستهدف' : 'Target Folder'}
            </label>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {availableFolders.map((f) => (
                <option key={f.id} value={f.id}>
                  {isAr ? f.nameAr : f.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'نوع المستند' : 'Document Type'}
            </label>
            <select
              value={documentTypeAr}
              onChange={(e) => setDocumentTypeAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {settings.customDocumentCategoriesAr.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'عنوان المستند' : 'Document Title'} <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'الصيغة' : 'Format'}
              </label>
              <select
                value={fileFormat}
                onChange={(e) => setFileFormat(e.target.value as FileFormat)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {(['PDF', 'DOCX', 'XLSX', 'JPG', 'PNG', 'DWG'] as FileFormat[]).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'الإصدار' : 'Version'}
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {isAr ? 'وصف المستند' : 'Description'}
          </label>
          <textarea
            rows={2}
            value={descriptionAr}
            onChange={(e) => setDescriptionAr(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </Modal>
  );
};
