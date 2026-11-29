import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  FolderPlus,
  Image as ImageIcon,
  Info,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ArchiveSection,
  CompanyArchiveCategory,
  DocumentItem,
  DocumentStatus,
  FileFormat,
} from '../../types';
import {
  COMPANY_CATEGORY_LABELS,
  DOCUMENT_STATUS_LABELS,
  UI_STRINGS,
  tLabel,
} from '../../i18n/translations';
import { DocumentStatusBadge } from '../shared/StatusBadge';
import { DocumentUploadModal } from './DocumentUploadModal';
import { FilePreviewModal } from '../shared/FilePreviewModal';
import { Modal } from '../shared/Modal';
import { downloadSampleDocument } from '../../utils/exportUtils';

export const DocumentsPage: React.FC = () => {
  const {
    language,
    projects,
    folders,
    documents,
    employees,
    route,
    addFolder,
    addDocument,
    renameDocument,
    updateDocumentMeta,
    showToast,
    settings,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [section, setSection] = useState<ArchiveSection>('project');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [companyCatFilter, setCompanyCatFilter] = useState<CompanyArchiveCategory | 'all'>('all');

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>(route.filter?.status || 'all');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParentId, setNewFolderParentId] = useState<string>('');

  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [editDocTitle, setEditDocTitle] = useState('');
  const [editDocType, setEditDocType] = useState('');
  const [editDocDesc, setEditDocDesc] = useState('');

  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (route.filter?.status) {
      setStatusFilter(route.filter.status);
    }
    if (route.filter?.documentId) {
      const target = documents.find((d) => d.id === route.filter?.documentId);
      if (target) {
        setSection(target.section);
        if (target.projectId) setSelectedProjectId(target.projectId);
        setPreviewDoc(target);
      }
    }
  }, [route.filter]);

  // Keep previewDoc synced with latest document status after approval actions
  const activePreviewDoc = useMemo(
    () => (previewDoc ? documents.find((d) => d.id === previewDoc.id) || null : null),
    [previewDoc, documents]
  );

  const visibleFolders = useMemo(() => {
    if (section === 'company') {
      return folders.filter(
        (f) =>
          f.section === 'company' &&
          (companyCatFilter === 'all' || f.companyCategory === companyCatFilter)
      );
    }
    return folders.filter(
      (f) =>
        f.section === 'project' &&
        (selectedProjectId === 'all' || f.projectId === selectedProjectId)
    );
  }, [folders, section, companyCatFilter, selectedProjectId]);

  const docTypes = useMemo(
    () => Array.from(new Set(documents.map((d) => (isAr ? d.documentTypeAr : d.documentTypeEn)))),
    [documents, isAr]
  );

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (typeFilter !== 'all') {
        const dt = isAr ? d.documentTypeAr : d.documentTypeEn;
        if (dt !== typeFilter) return false;
      }
      if (q) {
        const hit =
          d.nameAr.toLowerCase().includes(q) ||
          d.nameEn.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q);
        if (!hit) return false;
      }

      // If filtering specifically for review queue from Dashboard KPI, show across all sections unless user drills into folder
      if (route.filter?.status === 'under_review' && statusFilter === 'under_review' && selectedFolderId === 'all') {
        return true;
      }

      if (d.section !== section) return false;
      if (section === 'project' && selectedProjectId !== 'all' && d.projectId !== selectedProjectId) {
        return false;
      }
      if (section === 'company' && companyCatFilter !== 'all' && d.companyCategory !== companyCatFilter) {
        return false;
      }
      if (selectedFolderId !== 'all' && d.folderId !== selectedFolderId) {
        return false;
      }
      return true;
    });
  }, [
    documents,
    section,
    selectedProjectId,
    companyCatFilter,
    selectedFolderId,
    searchQuery,
    typeFilter,
    statusFilter,
    isAr,
    route.filter?.status,
  ]);

  const handleQuickDropUpload = (file: File) => {
    const ext = (file.name.split('.').pop() || 'PDF').toUpperCase();
    const allowed: FileFormat[] = ['PDF', 'DOCX', 'XLSX', 'JPG', 'PNG', 'DWG'];
    const fmt: FileFormat = allowed.includes(ext as FileFormat) ? (ext as FileFormat) : 'PDF';
    const kb = Math.max(1, Math.round(file.size / 1024));
    const size = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    const targetFolder =
      selectedFolderId !== 'all' ? selectedFolderId : visibleFolders[0]?.id || '';

    addDocument({
      nameAr: file.name.replace(/\.[^/.]+$/, ''),
      nameEn: file.name.replace(/\.[^/.]+$/, ''),
      fileName: file.name,
      section,
      folderId: targetFolder,
      projectId: section === 'project' && selectedProjectId !== 'all' ? selectedProjectId : projects[0]?.id,
      companyCategory:
        section === 'company'
          ? companyCatFilter === 'all'
            ? 'administrative'
            : companyCatFilter
          : undefined,
      documentTypeAr: fmt === 'DWG' ? 'مخطط معماري CAD' : 'مستند فني',
      documentTypeEn: fmt === 'DWG' ? 'CAD Drawing' : 'Technical Document',
      fileFormat: fmt,
      fileSize: size,
      uploadedById: settings.currentEmployeeId,
      version: 'v1.0',
      status: 'under_review',
      descriptionAr: 'تم الرفع بالسحب والإفلات في النموذج الأولي.',
      descriptionEn: 'Uploaded via drag-and-drop in prototype.',
    });
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    addFolder({
      section,
      projectId: section === 'project' && selectedProjectId !== 'all' ? selectedProjectId : undefined,
      companyCategory:
        section === 'company' && companyCatFilter !== 'all' ? companyCatFilter : undefined,
      parentFolderId: newFolderParentId || undefined,
      nameAr: newFolderName.trim(),
      nameEn: newFolderName.trim(),
    });
    setNewFolderName('');
    setNewFolderParentId('');
    setNewFolderOpen(false);
  };

  const openEditDoc = (d: DocumentItem) => {
    setEditingDoc(d);
    setEditDocTitle(isAr ? d.nameAr : d.nameEn);
    setEditDocType(isAr ? d.documentTypeAr : d.documentTypeEn);
    setEditDocDesc(isAr ? d.descriptionAr : d.descriptionEn);
  };

  const handleSaveDocMeta = () => {
    if (!editingDoc || !editDocTitle.trim()) return;
    renameDocument(editingDoc.id, editDocTitle.trim(), editDocTitle.trim());
    updateDocumentMeta(editingDoc.id, {
      documentTypeAr: editDocType,
      documentTypeEn: editDocType,
      descriptionAr: editDocDesc,
      descriptionEn: editDocDesc,
    });
    showToast(isAr ? 'تم تحديث بيانات المستند' : 'Document metadata updated');
    setEditingDoc(null);
  };

  const getUploaderName = (id: string) => {
    const e = employees.find((x) => x.id === id);
    return e ? (isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim() : '-';
  };

  const renderFormatIcon = (fmt: FileFormat) => {
    if (fmt === 'XLSX') return <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />;
    if (fmt === 'DOCX') return <FileCode2 className="w-4 h-4 text-blue-600 shrink-0" />;
    if (fmt === 'JPG' || fmt === 'PNG') return <ImageIcon className="w-4 h-4 text-amber-600 shrink-0" />;
    if (fmt === 'DWG') return <FileCode2 className="w-4 h-4 text-[#0B1F3A] dark:text-blue-300 shrink-0" />;
    return <FileText className="w-4 h-4 text-red-600 shrink-0" />;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'إدارة المستندات والأرشيف الرقمي' : 'Document Management & Digital Archive'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'الأرشفة المركزية لمستندات الشركة والمشاريع وسير عمل الاعتمادات'
              : 'Centralized archive for corporate and project documents with approval workflows'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNewFolderOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4 text-[#A67C37]" />
            <span>{isAr ? 'مجلد جديد' : 'New Folder'}</span>
          </button>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap"
          >
            <Upload className="w-4 h-4 text-[#E3BE76]" />
            <span>{ui.uploadDocument}</span>
          </button>
        </div>
      </div>

      {/* Prototype Notice */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 text-xs text-[#1D4E89] dark:text-blue-300">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{ui.prototypeStorageNote}</span>
      </div>

      {/* Section Switcher + Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* A. Company Archive vs B. Project Archive */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
            <button
              type="button"
              onClick={() => {
                setSection('project');
                setSelectedFolderId('all');
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                section === 'project'
                  ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAr ? 'ب. أرشيف المشاريع' : 'B. Project Archive'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('company');
                setSelectedFolderId('all');
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                section === 'company'
                  ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAr ? 'أ. أرشيف الشركة العام' : 'A. Company Archive'}
            </button>
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث باسم المستند أو اسم الملف...' : 'Search by document title or filename...'}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {section === 'project' ? (
            <select
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setSelectedFolderId('all');
              }}
              className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="all">{isAr ? 'كل المشاريع' : 'All Projects'}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} — {isAr ? p.nameAr : p.nameEn}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={companyCatFilter}
              onChange={(e) => {
                setCompanyCatFilter(e.target.value as CompanyArchiveCategory | 'all');
                setSelectedFolderId('all');
              }}
              className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="all">{isAr ? 'كل تصنيفات الشركة' : 'All Company Categories'}</option>
              {(Object.keys(COMPANY_CATEGORY_LABELS) as CompanyArchiveCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {tLabel(COMPANY_CATEGORY_LABELS[cat], language)}
                </option>
              ))}
            </select>
          )}

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="all">{isAr ? 'كل أنواع المستندات' : 'All Document Types'}</option>
            {docTypes.map((dt) => (
              <option key={dt} value={dt}>
                {dt}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="all">{isAr ? 'كل حالات الاعتماد' : 'All Approval Statuses'}</option>
            {(Object.keys(DOCUMENT_STATUS_LABELS) as DocumentStatus[]).map((st) => (
              <option key={st} value={st}>
                {tLabel(DOCUMENT_STATUS_LABELS[st], language)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setStatusFilter('all');
              setSelectedFolderId('all');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{ui.clearFilters}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Folders Tree + Documents List & Drag-and-Drop */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Folders Tree */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1.5 h-fit">
          <div className="flex items-center justify-between pb-2 mb-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {section === 'company'
                ? isAr
                  ? 'أقسام أرشيف الشركة'
                  : 'Company Categories'
                : isAr
                  ? 'مجلدات المشروع القياسية'
                  : 'Project Folders'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedFolderId('all')}
            className={`w-full px-3 py-2 text-xs rounded-lg text-start flex items-center justify-between ${
              selectedFolderId === 'all'
                ? 'bg-[#1D4E89] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'جميع المجلدات' : 'All Folders'}</span>
            </span>
          </button>
          {visibleFolders.map((f) => {
            const count = documents.filter((d) => d.folderId === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFolderId(f.id)}
                className={`w-full px-3 py-2 text-xs rounded-lg text-start flex items-center justify-between gap-2 ${
                  selectedFolderId === f.id
                    ? 'bg-[#1D4E89] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span className={`truncate ${f.parentFolderId ? 'ps-3 text-[11px]' : ''}`}>
                    {isAr ? f.nameAr : f.nameEn}
                  </span>
                </span>
                <span className="text-[10px] opacity-75 tabular-nums shrink-0">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Documents Table & Drop Zone */}
        <div className="lg:col-span-3 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleQuickDropUpload(f);
            }}
            className={`p-4 rounded-xl border-2 border-dashed flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors ${
              dragOver
                ? 'border-[#1D4E89] bg-blue-50/70 dark:bg-blue-950/30'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <Upload className="w-5 h-5 text-[#1D4E89] shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                  {isAr
                    ? 'اسحب وأفلت الملفات هنا للرفع السريع إلى المجلد الحالي'
                    : 'Drag and drop files here for quick upload to current folder'}
                </span>
                <span className="text-[11px] text-slate-500">
                  PDF · DOCX · XLSX · JPG · PNG · DWG
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
            >
              {isAr ? 'رفع مع تحديد البيانات' : 'Upload with Metadata'}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {filteredDocuments.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                {isAr ? 'لا توجد مستندات في هذا العرض' : 'No documents in this view'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المستند' : 'Document'}</th>
                      <th className="py-3 px-3 text-start font-semibold">{isAr ? 'النوع' : 'Type'}</th>
                      <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الإصدار' : 'Ver'}</th>
                      <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الحجم' : 'Size'}</th>
                      <th className="py-3 px-3 text-start font-semibold">{isAr ? 'رافع الملف' : 'Uploader'}</th>
                      <th className="py-3 px-3 text-start font-semibold">{isAr ? 'التاريخ' : 'Date'}</th>
                      <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الاعتماد' : 'Approval'}</th>
                      <th className="py-3 px-3 text-start font-semibold">{ui.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredDocuments.map((d) => (
                      <tr
                        key={d.id}
                        className="hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-3 px-3 max-w-[240px]">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(d)}
                            className="flex items-center gap-2.5 text-start w-full group"
                          >
                            {renderFormatIcon(d.fileFormat)}
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#1D4E89] truncate">
                                {isAr ? d.nameAr : d.nameEn}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono truncate">
                                {d.fileName}
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {isAr ? d.documentTypeAr : d.documentTypeEn}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {d.version}
                        </td>
                        <td className="py-3 px-3 tabular-nums text-slate-500 whitespace-nowrap">
                          {d.fileSize}
                        </td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {getUploaderName(d.uploadedById)}
                        </td>
                        <td className="py-3 px-3 tabular-nums text-slate-500 whitespace-nowrap">
                          {d.uploadedAt}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <DocumentStatusBadge status={d.status} lang={language} />
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(d)}
                              className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-[#1D4E89]"
                              title={isAr ? 'معاينة واعتماد' : 'Preview & Approve'}
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditDoc(d)}
                              className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-[#1D4E89]"
                              title={isAr ? 'إعادة تسمية / تعديل' : 'Rename / Edit Metadata'}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                downloadSampleDocument(
                                  d.fileName,
                                  isAr ? d.nameAr : d.nameEn,
                                  isAr ? d.descriptionAr : d.descriptionEn,
                                  language,
                                  d.previewDataUrl
                                )
                              }
                              className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-emerald-600"
                              title={isAr ? 'تنزيل' : 'Download'}
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Folder / Subfolder Modal */}
      <Modal
        isOpen={newFolderOpen}
        onClose={() => setNewFolderOpen(false)}
        title={isAr ? 'إنشاء مجلد / مجلد فرعي جديد' : 'Create New Folder / Subfolder'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setNewFolderOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
            >
              {ui.cancel}
            </button>
            <button
              type="button"
              onClick={handleCreateFolder}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
            >
              {isAr ? 'إنشاء المجلد' : 'Create Folder'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'اسم المجلد' : 'Folder Name'}
            </label>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder={isAr ? 'مثال: 09 - ملاحق ومراسلات' : 'Folder name...'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'مجلد أب (اختياري لإنشاء مجلد فرعي)' : 'Parent Folder (Optional subfolder)'}
            </label>
            <select
              value={newFolderParentId}
              onChange={(e) => setNewFolderParentId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="">{isAr ? 'مجلد رئيسي (بدون أب)' : 'Root folder'}</option>
              {visibleFolders.map((f) => (
                <option key={f.id} value={f.id}>
                  {isAr ? f.nameAr : f.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Edit Metadata / Rename Modal */}
      <Modal
        isOpen={!!editingDoc}
        onClose={() => setEditingDoc(null)}
        title={isAr ? 'تعديل بيانات وتسمية المستند' : 'Rename & Edit Document Metadata'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingDoc(null)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
            >
              {ui.cancel}
            </button>
            <button
              type="button"
              onClick={handleSaveDocMeta}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
            >
              {ui.save}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'عنوان المستند' : 'Document Title'}
            </label>
            <input
              type="text"
              value={editDocTitle}
              onChange={(e) => setEditDocTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'نوع المستند' : 'Document Type'}
            </label>
            <input
              type="text"
              value={editDocType}
              onChange={(e) => setEditDocType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'الوصف' : 'Description'}
            </label>
            <textarea
              rows={3}
              value={editDocDesc}
              onChange={(e) => setEditDocDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>
      </Modal>

      <DocumentUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultProjectId={selectedProjectId !== 'all' ? selectedProjectId : projects[0]?.id}
        defaultFolderId={selectedFolderId !== 'all' ? selectedFolderId : undefined}
        defaultSection={section}
      />

      <FilePreviewModal document={activePreviewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
