import React, { useEffect, useState } from 'react';
import { Upload, FileText, Trash2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  FileFormat,
  PriorityLevel,
  Project,
  ProjectAttachmentMeta,
  ProjectStatus,
} from '../../types';
import { Modal } from '../shared/Modal';
import { PRIORITY_LABELS, PROJECT_STATUS_LABELS, tLabel } from '../../i18n/translations';
import { buildPhasesForProject, TODAY_ISO } from '../../data/mockData';

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProject?: Project | null;
}

type AttachmentCat = ProjectAttachmentMeta['category'];

const ATTACHMENT_CATS: Array<{ id: AttachmentCat; ar: string; en: string }> = [
  { id: 'contract', ar: 'العقد', en: 'Contract' },
  { id: 'technical_proposal', ar: 'العرض الفني', en: 'Technical Proposal' },
  { id: 'scope_of_work', ar: 'نطاق العمل', en: 'Scope of Work' },
  { id: 'drawings', ar: 'المخططات', en: 'Drawings' },
  { id: 'schedule', ar: 'الجدول الزمني', en: 'Project Schedule' },
  { id: 'other', ar: 'مستندات داعمة أخرى', en: 'Other Supporting Docs' },
];

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  onClose,
  editingProject,
}) => {
  const {
    language,
    clients,
    employees,
    generateNextProjectId,
    addProject,
    updateProject,
    showToast,
  } = useApp();

  const isAr = language === 'ar';
  const [activeSection, setActiveSection] = useState<number>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [projectId, setProjectId] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [projectTypeAr, setProjectTypeAr] = useState('استشارات تصميم وإشراف هندسي');
  const [categoryAr, setCategoryAr] = useState('مشاريع عمرانية');
  const [clientId, setClientId] = useState('');
  const [cityAr, setCityAr] = useState('مكة المكرمة');
  const [locationAr, setLocationAr] = useState('');

  const [contractNumber, setContractNumber] = useState('');
  const [contractDate, setContractDate] = useState(TODAY_ISO);
  const [contractStartDate, setContractStartDate] = useState(TODAY_ISO);
  const [contractEndDate, setContractEndDate] = useState('2027-06-30');
  const [contractDuration, setContractDuration] = useState('7 أشهر');

  const [managerId, setManagerId] = useState('');
  const [leadEngineerId, setLeadEngineerId] = useState('');
  const [assignedEmployeeIds, setAssignedEmployeeIds] = useState<string[]>([]);
  const [teamSummaryAr, setTeamSummaryAr] = useState('');

  const [plannedStartDate, setPlannedStartDate] = useState(TODAY_ISO);
  const [actualStartDate, setActualStartDate] = useState('');
  const [plannedDeliveryDate, setPlannedDeliveryDate] = useState('2027-06-30');
  const [actualDeliveryDate, setActualDeliveryDate] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [plannedProgress, setPlannedProgress] = useState<number>(0);
  const [actualProgress, setActualProgress] = useState<number>(0);
  const [status, setStatus] = useState<ProjectStatus>('not_started');

  const [attachments, setAttachments] = useState<ProjectAttachmentMeta[]>([]);
  const [selectedAttachCat, setSelectedAttachCat] = useState<AttachmentCat>('contract');

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setActiveSection(1);
    if (editingProject) {
      setProjectId(editingProject.id);
      setNameAr(editingProject.nameAr);
      setNameEn(editingProject.nameEn);
      setDescriptionAr(editingProject.descriptionAr);
      setProjectTypeAr(editingProject.projectTypeAr);
      setCategoryAr(editingProject.categoryAr);
      setClientId(editingProject.clientId);
      setCityAr(editingProject.cityAr);
      setLocationAr(editingProject.locationAr);
      setContractNumber(editingProject.contractNumber);
      setContractDate(editingProject.contractDate);
      setContractStartDate(editingProject.contractStartDate);
      setContractEndDate(editingProject.contractEndDate);
      setContractDuration(editingProject.contractDuration);
      setManagerId(editingProject.managerId);
      setLeadEngineerId(editingProject.leadEngineerId);
      setAssignedEmployeeIds(editingProject.assignedEmployeeIds);
      setTeamSummaryAr(editingProject.teamSummaryAr);
      setPlannedStartDate(editingProject.plannedStartDate);
      setActualStartDate(editingProject.actualStartDate || '');
      setPlannedDeliveryDate(editingProject.plannedDeliveryDate);
      setActualDeliveryDate(editingProject.actualDeliveryDate || '');
      setPriority(editingProject.priority);
      setPlannedProgress(editingProject.plannedProgress);
      setActualProgress(editingProject.actualProgress);
      setStatus(editingProject.status);
      setAttachments(editingProject.attachments);
    } else {
      const nextId = generateNextProjectId();
      setProjectId(nextId);
      setNameAr('');
      setNameEn('');
      setDescriptionAr('');
      setProjectTypeAr('استشارات تصميم وإشراف هندسي');
      setCategoryAr('مشاريع عمرانية');
      setClientId(clients[0]?.id || '');
      setCityAr('مكة المكرمة');
      setLocationAr('');
      setContractNumber(`DEMO-CNT-${nextId.slice(-3)}`);
      setContractDate(TODAY_ISO);
      setContractStartDate(TODAY_ISO);
      setContractEndDate('2027-06-30');
      setContractDuration('7 أشهر');
      setManagerId(employees[1]?.id || employees[0]?.id || '');
      setLeadEngineerId(employees[3]?.id || employees[0]?.id || '');
      setAssignedEmployeeIds(employees.slice(1, 4).map((e) => e.id));
      setTeamSummaryAr('فريق التصميم المعماري والإنشائي والإشراف الفني');
      setPlannedStartDate(TODAY_ISO);
      setActualStartDate('');
      setPlannedDeliveryDate('2027-06-30');
      setActualDeliveryDate('');
      setPriority('medium');
      setPlannedProgress(10);
      setActualProgress(0);
      setStatus('not_started');
      setAttachments([]);
    }
  }, [isOpen, editingProject]);

  // Auto-calculate contract duration when dates change
  useEffect(() => {
    if (!contractStartDate || !contractEndDate) return;
    const s = new Date(contractStartDate).getTime();
    const e = new Date(contractEndDate).getTime();
    if (e > s) {
      const months = Math.max(1, Math.round((e - s) / (30 * 86400000)));
      setContractDuration(isAr ? `${months} شهر` : `${months} months`);
    }
  }, [contractStartDate, contractEndDate, isAr]);

  const toggleEmployee = (id: string) => {
    setAssignedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = (file.name.split('.').pop() || 'PDF').toUpperCase();
    const allowed: FileFormat[] = ['PDF', 'DOCX', 'XLSX', 'JPG', 'PNG', 'DWG'];
    const format: FileFormat = allowed.includes(ext as FileFormat) ? (ext as FileFormat) : 'PDF';
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeStr = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

    setAttachments((prev) => [
      ...prev,
      {
        id: `ATT-${Date.now()}`,
        category: selectedAttachCat,
        fileName: file.name,
        fileSize: sizeStr,
        fileType: format,
        uploadedAt: TODAY_ISO,
      },
    ]);
    e.target.value = '';
  };

  const validate = (asDraft: boolean): boolean => {
    const nextErr: Record<string, string> = {};
    if (!nameAr.trim()) {
      nextErr.nameAr = isAr ? 'اسم المشروع مطلوب' : 'Project name is required';
    }
    if (!asDraft) {
      if (!clientId) nextErr.clientId = isAr ? 'يرجى اختيار العميل' : 'Client is required';
      if (!cityAr.trim()) nextErr.cityAr = isAr ? 'المدينة مطلوبة' : 'City is required';
      if (!managerId) nextErr.managerId = isAr ? 'مدير المشروع مطلوب' : 'Project manager is required';
      if (!plannedStartDate || !plannedDeliveryDate) {
        nextErr.dates = isAr ? 'تواريخ البداية والتسليم مطلوبة' : 'Start and delivery dates are required';
      } else if (plannedDeliveryDate < plannedStartDate) {
        nextErr.dates = isAr
          ? 'تاريخ التسليم المخطط يجب أن يكون بعد تاريخ البداية'
          : 'Delivery date must be after start date';
      }
    }
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleSubmit = (asDraft: boolean) => {
    if (!validate(asDraft)) {
      if (errors.nameAr || !nameAr.trim() || !clientId || !cityAr.trim()) {
        setActiveSection(1);
      } else if (!managerId) {
        setActiveSection(3);
      } else {
        setActiveSection(4);
      }
      return;
    }

    const finalStatus: ProjectStatus = asDraft ? 'draft' : status;

    if (editingProject) {
      const res = updateProject(editingProject.id, {
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim() || nameAr.trim(),
        descriptionAr: descriptionAr.trim(),
        descriptionEn: descriptionAr.trim(),
        projectTypeAr,
        projectTypeEn: projectTypeAr,
        categoryAr,
        categoryEn: categoryAr,
        clientId,
        cityAr,
        cityEn: cityAr,
        locationAr: locationAr || cityAr,
        locationEn: locationAr || cityAr,
        contractNumber,
        contractDate,
        contractStartDate,
        contractEndDate,
        contractDuration,
        managerId,
        leadEngineerId,
        assignedEmployeeIds,
        teamSummaryAr,
        teamSummaryEn: teamSummaryAr,
        plannedStartDate,
        actualStartDate: actualStartDate || undefined,
        plannedDeliveryDate,
        actualDeliveryDate: actualDeliveryDate || undefined,
        priority,
        plannedProgress,
        actualProgress,
        status: finalStatus,
        attachments,
      });
      if (!res.ok) {
        showToast(isAr ? res.errorAr || '' : res.errorEn || '', 'error');
        return;
      }
      showToast(isAr ? 'تم تحديث بيانات المشروع' : 'Project updated');
      onClose();
    } else {
      const newProject: Project = {
        id: projectId,
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim() || nameAr.trim(),
        descriptionAr:
          descriptionAr.trim() ||
          'مشروع استشارات هندسية وتصميم مضاف عبر النموذج التفاعلي.',
        descriptionEn: descriptionAr.trim() || 'Engineering consultancy project (prototype record).',
        projectTypeAr,
        projectTypeEn: projectTypeAr,
        categoryAr,
        categoryEn: categoryAr,
        clientId,
        cityAr,
        cityEn: cityAr,
        locationAr: locationAr || cityAr,
        locationEn: locationAr || cityAr,
        contractNumber,
        contractDate,
        contractStartDate,
        contractEndDate,
        contractDuration,
        managerId,
        leadEngineerId,
        assignedEmployeeIds,
        teamSummaryAr,
        teamSummaryEn: teamSummaryAr,
        plannedStartDate,
        actualStartDate: actualStartDate || undefined,
        plannedDeliveryDate,
        actualDeliveryDate: actualDeliveryDate || undefined,
        priority,
        plannedProgress,
        actualProgress,
        status: finalStatus,
        lastUpdated: TODAY_ISO,
        phases: buildPhasesForProject(
          projectId,
          plannedStartDate,
          plannedDeliveryDate,
          actualProgress,
          finalStatus === 'delayed'
        ),
        attachments,
        reports: [],
        isDemoData: true,
      };
      addProject(newProject);
      onClose();
    }
  };

  const sections = [
    { num: 1, ar: '1. المعلومات الأساسية', en: '1. Basic Info' },
    { num: 2, ar: '2. بيانات العقد', en: '2. Contract' },
    { num: 3, ar: '3. المسؤوليات والفريق', en: '3. Team' },
    { num: 4, ar: '4. التخطيط والتنفيذ', en: '4. Planning' },
    { num: 5, ar: '5. مرفقات المشروع', en: '5. Attachments' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingProject
          ? isAr
            ? `تعديل المشروع: ${editingProject.nameAr}`
            : `Edit Project: ${editingProject.nameEn}`
          : isAr
            ? 'إضافة مشروع جديد'
            : 'Create New Project'
      }
      subtitle={
        isAr
          ? `رقم المشروع التلقائي: ${projectId}`
          : `Auto-generated Project ID: ${projectId}`
      }
      maxWidthClass="max-w-4xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#1D4E89] text-[#1D4E89] dark:text-blue-300 dark:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30"
            >
              {isAr ? 'حفظ كمسودة' : 'Save Draft'}
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D]"
            >
              {editingProject
                ? isAr
                  ? 'حفظ التعديلات'
                  : 'Save Changes'
                : isAr
                  ? 'إنشاء المشروع'
                  : 'Create Project'}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Section Stepper Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {sections.map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setActiveSection(s.num)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                activeSection === s.num
                  ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {isAr ? s.ar : s.en}
            </button>
          ))}
        </div>

        {Object.keys(errors).length > 0 && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{Object.values(errors).join(' · ')}</span>
          </div>
        )}

        {/* Section 1: Basic Information */}
        {activeSection === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'رقم المشروع (تلقائي)' : 'Project ID (Auto)'}
              </label>
              <input
                type="text"
                value={projectId}
                disabled
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'العميل / الجهة' : 'Client'} <span className="text-red-600">*</span>
              </label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isAr ? c.organizationNameAr : c.organizationNameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'اسم المشروع (بالعربية)' : 'Project Name (Arabic)'}{' '}
                <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder={isAr ? 'مثال: مشروع تطوير المركز التجاري...' : 'Project Arabic name...'}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'اسم المشروع (بالإنجليزية)' : 'Project Name (English)'}
              </label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="Optional English title"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'نوع المشروع' : 'Project Type'}
              </label>
              <select
                value={projectTypeAr}
                onChange={(e) => setProjectTypeAr(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="استشارات تصميم وإشراف هندسي">استشارات تصميم وإشراف هندسي</option>
                <option value="تخطيط عمراني ودراسات حضرية">تخطيط عمراني ودراسات حضرية</option>
                <option value="دراسات هندسية وتقييم فني">دراسات هندسية وتقييم فني</option>
                <option value="تصميم وإشراف صناعي">تصميم وإشراف صناعي</option>
                <option value="دراسات وبنية تحتية">دراسات وبنية تحتية</option>
                <option value="إشراف وتنفيذ">إشراف وتنفيذ</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تصنيف المشروع' : 'Project Category'}
              </label>
              <select
                value={categoryAr}
                onChange={(e) => setCategoryAr(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="أبراج ومشاريع ضيافة">أبراج ومشاريع ضيافة</option>
                <option value="مشاريع تجارية">مشاريع تجارية</option>
                <option value="مشاريع صناعية">مشاريع صناعية</option>
                <option value="مشاريع بنية تحتية">مشاريع بنية تحتية</option>
                <option value="التخطيط العمراني">التخطيط العمراني</option>
                <option value="منشآت رياضية واجتماعية">منشآت رياضية واجتماعية</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'المدينة' : 'City'} <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={cityAr}
                onChange={(e) => setCityAr(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'موقع المشروع التفصيلي' : 'Project Location'}
              </label>
              <input
                type="text"
                value={locationAr}
                onChange={(e) => setLocationAr(e.target.value)}
                placeholder={isAr ? 'الحي / الطريق / القطاع' : 'District / Road / Sector'}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'وصف المشروع ونطاق العمل' : 'Project Description & Scope'}
              </label>
              <textarea
                rows={3}
                value={descriptionAr}
                onChange={(e) => setDescriptionAr(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        )}

        {/* Section 2: Contract Information */}
        {activeSection === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'رقم العقد (مرجع تجريبي)' : 'Contract Number'}
              </label>
              <input
                type="text"
                value={contractNumber}
                onChange={(e) => setContractNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تاريخ توقيع العقد' : 'Contract Date'}
              </label>
              <input
                type="date"
                value={contractDate}
                onChange={(e) => setContractDate(e.target.value)}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تاريخ بداية العقد' : 'Contract Start Date'}
              </label>
              <input
                type="date"
                value={contractStartDate}
                onChange={(e) => setContractStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تاريخ نهاية العقد' : 'Contract End Date'}
              </label>
              <input
                type="date"
                value={contractEndDate}
                onChange={(e) => setContractEndDate(e.target.value)}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'مدة العقد' : 'Contract Duration'}
              </label>
              <input
                type="text"
                value={contractDuration}
                onChange={(e) => setContractDuration(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        )}

        {/* Section 3: Responsibilities */}
        {activeSection === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? 'مدير المشروع' : 'Project Manager'}{' '}
                  <span className="text-red-600">*</span>
                </label>
                <select
                  value={managerId}
                  onChange={(e) => setManagerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {isAr ? emp.fullNameAr : emp.fullNameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? 'المهندس المسؤول' : 'Responsible Engineer'}
                </label>
                <select
                  value={leadEngineerId}
                  onChange={(e) => setLeadEngineerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {isAr ? emp.fullNameAr : emp.fullNameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'وصف فريق المشروع' : 'Project Team Summary'}
              </label>
              <input
                type="text"
                value={teamSummaryAr}
                onChange={(e) => setTeamSummaryAr(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                {isAr ? 'الموظفون المكلفون بالمشروع' : 'Assigned Employees'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border border-slate-200 dark:border-slate-700 rounded-lg">
                {employees.map((emp) => {
                  const checked = assignedEmployeeIds.includes(emp.id);
                  return (
                    <label
                      key={emp.id}
                      className={`flex items-center gap-2.5 p-2 rounded-md border text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#1D4E89] bg-blue-50/60 dark:bg-blue-950/30 text-slate-900 dark:text-slate-100'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleEmployee(emp.id)}
                        className="rounded border-slate-300 text-[#1D4E89]"
                      />
                      <div className="min-w-0">
                        <div className="font-medium truncate">
                          {isAr ? emp.fullNameAr : emp.fullNameEn}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {isAr ? emp.jobTitleAr : emp.jobTitleEn}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Section 4: Planning & Execution */}
        {activeSection === 4 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تاريخ البداية المخطط' : 'Planned Start Date'}{' '}
                <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                value={plannedStartDate}
                onChange={(e) => setPlannedStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تاريخ البداية الفعلي' : 'Actual Start Date'}
              </label>
              <input
                type="date"
                value={actualStartDate}
                onChange={(e) => setActualStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تاريخ التسليم المخطط' : 'Planned Delivery Date'}{' '}
                <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                value={plannedDeliveryDate}
                onChange={(e) => setPlannedDeliveryDate(e.target.value)}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'تاريخ التسليم الفعلي' : 'Actual Delivery Date'}
              </label>
              <input
                type="date"
                value={actualDeliveryDate}
                onChange={(e) => setActualDeliveryDate(e.target.value)}
                className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'أولوية المشروع' : 'Project Priority'}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {(Object.keys(PRIORITY_LABELS) as PriorityLevel[]).map((k) => (
                  <option key={k} value={k}>
                    {tLabel(PRIORITY_LABELS[k], language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'حالة المشروع' : 'Project Status'}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {tLabel(PROJECT_STATUS_LABELS[k], language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? `نسبة الإنجاز المخططة (${plannedProgress}%)` : `Planned Progress (${plannedProgress}%)`}
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={plannedProgress}
                onChange={(e) => setPlannedProgress(Number(e.target.value))}
                className="w-full accent-[#1D4E89]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? `نسبة الإنجاز الفعلية (${actualProgress}%)` : `Actual Progress (${actualProgress}%)`}
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={actualProgress}
                onChange={(e) => setActualProgress(Number(e.target.value))}
                className="w-full accent-[#0B1F3A]"
              />
            </div>
          </div>
        )}

        {/* Section 5: Project Attachments */}
        {activeSection === 5 && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
              <div className="flex-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {isAr ? 'تصنيف المرفق' : 'Attachment Category'}
                </label>
                <select
                  value={selectedAttachCat}
                  onChange={(e) => setSelectedAttachCat(e.target.value as AttachmentCat)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {ATTACHMENT_CATS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.ar : c.en}
                    </option>
                  ))}
                </select>
              </div>
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#1D4E89] text-white hover:bg-[#163D6B] cursor-pointer transition-colors shrink-0">
                <Upload className="w-4 h-4" />
                <span>{isAr ? 'اختيار ملف للرفع (محاكاة)' : 'Select File (Simulated)'}</span>
                <input type="file" onChange={handleFilePick} className="hidden" />
              </label>
            </div>

            {attachments.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500 border border-slate-200 dark:border-slate-800 rounded-lg">
                {isAr ? 'لم يتم إرفاق ملفات بعد' : 'No attachments added yet'}
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                {attachments.map((att) => {
                  const catObj = ATTACHMENT_CATS.find((c) => c.id === att.category);
                  return (
                    <div key={att.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-4 h-4 text-[#1D4E89] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                            {att.fileName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {catObj ? (isAr ? catObj.ar : catObj.en) : att.category} ·{' '}
                            {att.fileType} · {att.fileSize}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((prev) => prev.filter((x) => x.id !== att.id))
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                        aria-label="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
