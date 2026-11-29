import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Calendar,
  CheckSquare,
  Edit3,
  FileText,
  FolderOpen,
  History,
  MapPin,
  Plus,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';
import {
  getEffectiveProjectStatus,
  getEffectiveTaskStatus,
  useApp,
} from '../../context/AppContext';
import { DocumentItem, ProjectStatus, TaskStatus } from '../../types';
import { PROJECT_STATUS_LABELS, TASK_STATUS_LABELS, tLabel } from '../../i18n/translations';
import {
  DocumentStatusBadge,
  PriorityBadge,
  ProjectStatusBadge,
  TaskStatusBadge,
} from '../shared/StatusBadge';
import { ProgressBar } from '../shared/ProgressBar';
import { Modal } from '../shared/Modal';
import { ProjectFormModal } from './ProjectFormModal';
import { TaskFormModal } from '../tasks/TaskFormModal';
import { DocumentUploadModal } from '../documents/DocumentUploadModal';
import { FilePreviewModal } from '../shared/FilePreviewModal';
import { TODAY_ISO } from '../../data/mockData';

type ProjectTab =
  | 'overview'
  | 'info'
  | 'timeline'
  | 'tasks'
  | 'team'
  | 'documents'
  | 'reports'
  | 'activity';

export const ProjectDetailsPage: React.FC = () => {
  const {
    language,
    route,
    navigate,
    projects,
    tasks,
    folders,
    documents,
    employees,
    clients,
    activities,
    settings,
    updateProject,
    updateProjectPhases,
    updateTask,
    addProjectReport,
    showToast,
  } = useApp();

  const isAr = language === 'ar';
  const project = projects.find((p) => p.id === route.projectId) || projects[0];

  const [activeTab, setActiveTab] = useState<ProjectTab>('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');

  // Update Progress Modal State
  const [draftProgress, setDraftProgress] = useState(project?.actualProgress || 0);
  const [draftStatus, setDraftStatus] = useState<ProjectStatus>(project?.status || 'in_progress');

  // New Report Form State
  const [repTitle, setRepTitle] = useState('');
  const [repSummary, setRepSummary] = useState('');
  const [repType, setRepType] = useState<'weekly' | 'monthly' | 'technical' | 'milestone'>('weekly');

  if (!project) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
        <p className="text-sm text-slate-600">{isAr ? 'المشروع غير موجود' : 'Project not found'}</p>
        <button
          type="button"
          onClick={() => navigate('projects')}
          className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
        >
          {isAr ? 'العودة للمشاريع' : 'Back to Projects'}
        </button>
      </div>
    );
  }

  const effStatus = getEffectiveProjectStatus(project, settings.autoFlagOverdue);
  const client = clients.find((c) => c.id === project.clientId);
  const manager = employees.find((e) => e.id === project.managerId);
  const leadEng = employees.find((e) => e.id === project.leadEngineerId);
  const projectTeam = employees.filter((e) => project.assignedEmployeeIds.includes(e.id));
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const projectFolders = folders.filter((f) => f.section === 'project' && f.projectId === project.id);
  const projectDocs = documents.filter(
    (d) => d.projectId === project.id && (selectedFolderId === 'all' || d.folderId === selectedFolderId)
  );
  const projectActivities = activities.filter((a) => a.projectId === project.id);

  const openProgressModal = () => {
    setDraftProgress(project.actualProgress);
    setDraftStatus(project.status);
    setProgressModalOpen(true);
  };

  const handleSaveProgress = () => {
    const res = updateProject(project.id, {
      actualProgress: draftProgress,
      status: draftStatus,
      actualDeliveryDate: draftStatus === 'completed' ? TODAY_ISO : project.actualDeliveryDate,
    });
    if (!res.ok) {
      showToast(isAr ? res.errorAr || '' : res.errorEn || '', 'error');
      return;
    }
    showToast(isAr ? 'تم تحديث نسبة الإنجاز والحالة' : 'Progress and status updated');
    setProgressModalOpen(false);
  };

  const handlePhaseProgressChange = (phaseId: string, newProgress: number) => {
    const nextPhases = project.phases.map((ph) => {
      if (ph.id !== phaseId) return ph;
      const st = newProgress === 100 ? 'completed' : newProgress > 0 ? 'in_progress' : 'not_started';
      return { ...ph, progress: newProgress, status: st as typeof ph.status };
    });
    updateProjectPhases(project.id, nextPhases);
    showToast(isAr ? 'تم تحديث تقدم المرحلة' : 'Phase progress updated');
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repTitle.trim() || !repSummary.trim()) return;
    addProjectReport(project.id, {
      titleAr: repTitle.trim(),
      titleEn: repTitle.trim(),
      summaryAr: repSummary.trim(),
      summaryEn: repSummary.trim(),
      authorId: settings.currentEmployeeId,
      date: TODAY_ISO,
      progressAtTime: project.actualProgress,
      type: repType,
    });
    setRepTitle('');
    setRepSummary('');
  };

  const tabs: Array<{ id: ProjectTab; ar: string; en: string }> = [
    { id: 'overview', ar: 'نظرة عامة', en: 'Overview' },
    { id: 'info', ar: 'معلومات المشروع', en: 'Project Info' },
    { id: 'timeline', ar: 'المراحل والجدول الزمني', en: 'Phases & Timeline' },
    { id: 'tasks', ar: `المهام والتكليفات (${projectTasks.length})`, en: `Tasks (${projectTasks.length})` },
    { id: 'team', ar: `فريق العمل (${projectTeam.length})`, en: `Team (${projectTeam.length})` },
    { id: 'documents', ar: 'المستندات والملفات', en: 'Documents' },
    { id: 'reports', ar: 'التقارير والتحديثات', en: 'Reports' },
    { id: 'activity', ar: 'سجل النشاط', en: 'Activity Log' },
  ];

  return (
    <div className="space-y-5">
      {/* Breadcrumb Back */}
      <button
        type="button"
        onClick={() => navigate('projects')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white"
      >
        {isAr ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
        <span>{isAr ? 'العودة إلى قائمة المشاريع' : 'Back to Projects'}</span>
      </button>

      {/* Project Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#1D4E89] dark:text-blue-400">
                {project.id}
              </span>
              <span>·</span>
              <span>{isAr ? project.categoryAr : project.categoryEn}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {isAr ? project.cityAr : project.cityEn}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {isAr ? project.nameAr : project.nameEn}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <ProjectStatusBadge status={effStatus} lang={language} />
              <PriorityBadge priority={project.priority} lang={language} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isAr ? 'تعديل المشروع' : 'Edit Project'}</span>
            </button>
            <button
              type="button"
              onClick={openProgressModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1D4E89] text-[#1D4E89] dark:text-blue-300 dark:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30 whitespace-nowrap"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{isAr ? 'تحديث الإنجاز' : 'Update Progress'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTaskModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#1D4E89] text-white hover:bg-[#163D6B] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة مهمة' : 'Add Task'}</span>
            </button>
            <button
              type="button"
              onClick={() => setUploadModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#E3BE76]" />
              <span>{isAr ? 'رفع مستند' : 'Upload Document'}</span>
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <span className="text-slate-400 block">{isAr ? 'العميل / الجهة' : 'Client'}</span>
            <span className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
              {client ? (isAr ? client.organizationNameAr : client.organizationNameEn).split('(')[0] : '-'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">{isAr ? 'مدير المشروع' : 'Project Manager'}</span>
            <span className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
              {manager ? (isAr ? manager.fullNameAr : manager.fullNameEn).split('(')[0] : '-'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">{isAr ? 'تاريخ البداية' : 'Start Date'}</span>
            <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums mt-0.5 block">
              {project.plannedStartDate}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">{isAr ? 'تاريخ التسليم المخطط' : 'Delivery Date'}</span>
            <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums mt-0.5 block">
              {project.plannedDeliveryDate}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-4 lg:col-span-1">
            <span className="text-slate-400 block mb-1">{isAr ? 'نسبة الإنجاز الفعلي' : 'Actual Progress'}</span>
            <ProgressBar
              value={project.actualProgress}
              planned={project.plannedProgress}
              delayed={effStatus === 'delayed'}
            />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {isAr ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isAr ? 'ملخص المشروع ونطاق العمل' : 'Project Summary & Scope'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr ? project.descriptionAr : project.descriptionEn}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-500 block">{isAr ? 'الإنجاز المخطط' : 'Planned'}</span>
                  <span className="text-base font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                    {project.plannedProgress}%
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-500 block">{isAr ? 'الإنجاز الفعلي' : 'Actual'}</span>
                  <span className="text-base font-bold text-[#1D4E89] dark:text-blue-400 tabular-nums">
                    {project.actualProgress}%
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-500 block">{isAr ? 'المهام المفتوحة' : 'Open Tasks'}</span>
                  <span className="text-base font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                    {projectTasks.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').length}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-500 block">{isAr ? 'المستندات' : 'Documents'}</span>
                  <span className="text-base font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                    {documents.filter((d) => d.projectId === project.id).length}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {isAr ? 'المواعيد والمهام القادمة للمشروع' : 'Project Upcoming Tasks'}
              </h2>
              {projectTasks.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">{isAr ? 'لا توجد مهام مسجلة' : 'No tasks logged'}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {projectTasks.slice(0, 4).map((t) => (
                    <div key={t.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <span className="font-medium text-slate-800 dark:text-slate-200 block truncate">
                          {isAr ? t.titleAr : t.titleEn}
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {isAr ? 'التسليم:' : 'Due:'} {t.dueDate}
                        </span>
                      </div>
                      <TaskStatusBadge status={getEffectiveTaskStatus(t)} lang={language} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isAr ? 'فريق القيادة والتنفيذ' : 'Project Leadership & Team'}
              </h2>
              <div className="space-y-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-400 block">{isAr ? 'مدير المشروع' : 'Project Manager'}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {manager ? (isAr ? manager.fullNameAr : manager.fullNameEn) : '-'}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-400 block">{isAr ? 'المهندس المسؤول' : 'Lead Engineer'}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {leadEng ? (isAr ? leadEng.fullNameAr : leadEng.fullNameEn) : '-'}
                  </span>
                </div>
                <div className="pt-1">
                  <span className="text-[11px] text-slate-500 block mb-1.5">
                    {isAr ? `أعضاء الفريق (${projectTeam.length})` : `Team Members (${projectTeam.length})`}
                  </span>
                  <div className="space-y-1">
                    {projectTeam.map((m) => (
                      <div key={m.id} className="text-[11px] text-slate-700 dark:text-slate-300">
                        · {(isAr ? m.fullNameAr : m.fullNameEn).split('(')[0]}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {isAr ? 'أحدث النشاطات' : 'Latest Activity'}
              </h2>
              {projectActivities.length === 0 ? (
                <p className="text-xs text-slate-500">{isAr ? 'لا توجد نشاطات حديثة' : 'No recent activities'}</p>
              ) : (
                <div className="space-y-3">
                  {projectActivities.slice(0, 4).map((act) => (
                    <div key={act.id} className="text-xs border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {isAr ? act.titleAr : act.titleEn}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {isAr ? act.descriptionAr : act.descriptionEn}
                      </p>
                      <span className="text-[10px] text-slate-400 tabular-nums">{act.timestamp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Project Info */}
      {activeTab === 'info' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isAr ? 'البيانات المسجلة للمشروع والعقد' : 'Registered Project & Contract Information'}
            </h2>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isAr ? 'تحرير البيانات' : 'Edit Info'}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {[
              { k: isAr ? 'رقم المشروع' : 'Project ID', v: project.id },
              { k: isAr ? 'نوع المشروع' : 'Type', v: isAr ? project.projectTypeAr : project.projectTypeEn },
              { k: isAr ? 'التصنيف' : 'Category', v: isAr ? project.categoryAr : project.categoryEn },
              { k: isAr ? 'المدينة' : 'City', v: isAr ? project.cityAr : project.cityEn },
              { k: isAr ? 'الموقع التفصيلي' : 'Location', v: isAr ? project.locationAr : project.locationEn },
              { k: isAr ? 'رقم العقد (مرجع)' : 'Contract Ref', v: project.contractNumber },
              { k: isAr ? 'تاريخ العقد' : 'Contract Date', v: project.contractDate },
              { k: isAr ? 'بداية العقد' : 'Contract Start', v: project.contractStartDate },
              { k: isAr ? 'نهاية العقد' : 'Contract End', v: project.contractEndDate },
              { k: isAr ? 'مدة العقد' : 'Duration', v: project.contractDuration },
              { k: isAr ? 'البداية المخططة' : 'Planned Start', v: project.plannedStartDate },
              { k: isAr ? 'التسليم المخطط' : 'Planned Delivery', v: project.plannedDeliveryDate },
            ].map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 block">{item.k}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 block tabular-nums">
                  {item.v || '-'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Phases & Timeline */}
      {activeTab === 'timeline' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isAr ? 'مراحل دورة حياة المشروع' : 'Project Lifecycle Phases'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isAr ? 'يمكنك تعديل نسبة إنجاز كل مرحلة مباشرة' : 'Adjust completion percentage per phase'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('timeline', { filter: { projectId: project.id } })}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4E89] dark:text-blue-400 hover:underline"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{isAr ? 'فتح في مخطط جانت' : 'Open in Gantt Chart'}</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 px-3 text-start">#</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? 'المرحلة' : 'Phase'}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? 'المعلم الرئيسي' : 'Milestone'}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? 'البداية المخططة' : 'Start'}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? 'النهاية المخططة' : 'End'}</th>
                  <th className="py-2.5 px-3 text-start w-44">{isAr ? 'التقدم' : 'Progress'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {project.phases.map((ph) => (
                  <tr key={ph.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-mono text-slate-400">{ph.order}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                      {isAr ? ph.nameAr : ph.nameEn}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {isAr ? ph.milestone || '—' : ph.milestoneEn || '—'}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-slate-600 dark:text-slate-400">
                      {ph.plannedStart}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-slate-600 dark:text-slate-400">
                      {ph.plannedEnd}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={ph.progress}
                          onChange={(e) => handlePhaseProgressChange(ph.id, Number(e.target.value))}
                          className="w-24 accent-[#1D4E89]"
                        />
                        <span className="tabular-nums font-medium w-8 text-end">{ph.progress}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Project Tasks */}
      {activeTab === 'tasks' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isAr ? 'مهام وتكليفات المشروع' : 'Project Tasks & Assignments'}
            </h2>
            <button
              type="button"
              onClick={() => setTaskModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة مهمة' : 'Add Task'}</span>
            </button>
          </div>
          {projectTasks.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              <CheckSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              {isAr ? 'لا توجد مهام مسجلة لهذا المشروع' : 'No tasks for this project yet'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-3 text-start">{isAr ? 'الرقم' : 'ID'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'المهمة' : 'Task'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'المكلف' : 'Assignee'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'التسليم' : 'Due Date'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'الإنجاز' : 'Progress'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {projectTasks.map((t) => {
                    const emp = employees.find((e) => e.id === t.assignedToId);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-mono text-slate-400">{t.id}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                          {isAr ? t.titleAr : t.titleEn}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                          {emp ? (isAr ? emp.fullNameAr : emp.fullNameEn).split('(')[0] : '-'}
                        </td>
                        <td className="py-2.5 px-3 tabular-nums text-slate-600 dark:text-slate-400">
                          {t.dueDate}
                        </td>
                        <td className="py-2.5 px-3 w-36">
                          <ProgressBar value={t.completionPercentage} compact />
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={t.status}
                            onChange={(e) =>
                              updateTask(t.id, { status: e.target.value as TaskStatus })
                            }
                            className="px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                          >
                            {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map((st) => (
                              <option key={st} value={st}>
                                {tLabel(TASK_STATUS_LABELS[st], language)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Project Team */}
      {activeTab === 'team' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectTeam.map((emp) => {
            const empTasks = projectTasks.filter((t) => t.assignedToId === emp.id);
            return (
              <div
                key={emp.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-[#E3BE76] font-bold text-sm flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {isAr ? emp.fullNameAr : emp.fullNameEn}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {isAr ? emp.jobTitleAr : emp.jobTitleEn}
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                  <div>
                    <span className="text-slate-400">{isAr ? 'القسم:' : 'Dept:'}</span>{' '}
                    {isAr ? emp.departmentAr : emp.departmentEn}
                  </div>
                  <div>
                    <span className="text-slate-400">{isAr ? 'التخصص:' : 'Specialty:'}</span>{' '}
                    {isAr ? emp.specializationAr : emp.specializationEn}
                  </div>
                  <div>
                    <span className="text-slate-400">{isAr ? 'المهام بالمشروع:' : 'Project Tasks:'}</span>{' '}
                    <span className="font-semibold tabular-nums">{empTasks.length}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 6: Project Documents */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2 h-fit">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
              {isAr ? 'مجلدات المشروع' : 'Project Folders'}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedFolderId('all')}
              className={`w-full px-3 py-2 text-xs rounded-lg text-start flex items-center gap-2 ${
                selectedFolderId === 'all'
                  ? 'bg-[#1D4E89] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'كافة مستندات المشروع' : 'All Project Documents'}</span>
            </button>
            {projectFolders.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFolderId(f.id)}
                className={`w-full px-3 py-2 text-xs rounded-lg text-start flex items-center gap-2 ${
                  selectedFolderId === f.id
                    ? 'bg-[#1D4E89] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <FolderOpen className="w-4 h-4 shrink-0" />
                <span className="truncate">{isAr ? f.nameAr : f.nameEn}</span>
              </button>
            ))}
          </div>

          <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isAr ? 'الملفات والمخططات' : 'Files & Drawings'} ({projectDocs.length})
              </h3>
              <button
                type="button"
                onClick={() => setUploadModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isAr ? 'رفع ملف' : 'Upload File'}</span>
              </button>
            </div>

            {projectDocs.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                {isAr ? 'لا توجد مستندات في هذا المجلد' : 'No documents in this folder'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {projectDocs.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => setPreviewDoc(d)}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-lg cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-4 h-4 text-[#1D4E89] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {isAr ? d.nameAr : d.nameEn}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {d.fileFormat} · {d.fileSize} · {d.version} · {d.uploadedAt}
                        </div>
                      </div>
                    </div>
                    <DocumentStatusBadge status={d.status} lang={language} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: Reports & Updates */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-3">
            {project.reports.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500">
                {isAr ? 'لا توجد تقارير مرحلية مضافة بعد' : 'No progress reports logged yet'}
              </div>
            ) : (
              project.reports.map((rep) => {
                const author = employees.find((e) => e.id === rep.authorId);
                return (
                  <div
                    key={rep.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {isAr ? rep.titleAr : rep.titleEn}
                      </span>
                      <span className="text-slate-400 tabular-nums">{rep.date}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isAr ? rep.summaryAr : rep.summaryEn}
                    </p>
                    <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span>
                        {author ? (isAr ? author.fullNameAr : author.fullNameEn).split('(')[0] : '-'}
                      </span>
                      <span className="tabular-nums font-medium">
                        {isAr ? 'الإنجاز وقت التقرير:' : 'Progress:'} {rep.progressAtTime}%
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleAddReport}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isAr ? 'إضافة تقرير تحديث جديد' : 'Add Progress Update'}
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'عنوان التقرير' : 'Report Title'}
              </label>
              <input
                type="text"
                required
                value={repTitle}
                onChange={(e) => setRepTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'نوع التقرير' : 'Type'}
              </label>
              <select
                value={repType}
                onChange={(e) => setRepType(e.target.value as typeof repType)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="weekly">{isAr ? 'تقرير أسبوعي' : 'Weekly'}</option>
                <option value="monthly">{isAr ? 'تقرير شهري' : 'Monthly'}</option>
                <option value="technical">{isAr ? 'تقرير فني' : 'Technical'}</option>
                <option value="milestone">{isAr ? 'تقرير معلم رئيسي' : 'Milestone'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'ملخص الإنجاز والتوصيات' : 'Summary'}
              </label>
              <textarea
                rows={4}
                required
                value={repSummary}
                onChange={(e) => setRepSummary(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D]"
            >
              {isAr ? 'حفظ ونشر التقرير' : 'Publish Report'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 8: Activity Log */}
      {activeTab === 'activity' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
            {isAr ? 'سجل نشاط المشروع' : 'Project Activity History'}
          </h2>
          {projectActivities.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              {isAr ? 'لا توجد سجلات نشاط لهذا المشروع' : 'No activity records yet'}
            </div>
          ) : (
            <div className="space-y-3">
              {projectActivities.map((act) => (
                <div
                  key={act.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {isAr ? act.titleAr : act.titleEn}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {isAr ? act.descriptionAr : act.descriptionEn}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                    {act.timestamp}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Update Progress Modal */}
      <Modal
        isOpen={progressModalOpen}
        onClose={() => setProgressModalOpen(false)}
        title={isAr ? 'تحديث تقدم المشروع وحالته' : 'Update Project Progress & Status'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setProgressModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSaveProgress}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
            >
              {isAr ? 'حفظ التحديث' : 'Save Update'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? `نسبة الإنجاز الفعلي: ${draftProgress}%` : `Actual Progress: ${draftProgress}%`}
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={draftProgress}
              onChange={(e) => setDraftProgress(Number(e.target.value))}
              className="w-full accent-[#1D4E89]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'حالة المشروع' : 'Project Status'}
            </label>
            <select
              value={draftStatus}
              onChange={(e) => setDraftStatus(e.target.value as ProjectStatus)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((st) => (
                <option key={st} value={st}>
                  {tLabel(PROJECT_STATUS_LABELS[st], language)}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1.5">
              {isAr
                ? 'ملاحظة: يشترط لإغلاق المشروع أو إكماله وصول الإنجاز إلى 100% وإغلاق جميع المهام المفتوحة.'
                : 'Note: Marking Completed or Closed requires 100% progress and no open tasks.'}
            </p>
          </div>
        </div>
      </Modal>

      <ProjectFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        editingProject={project}
      />

      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        defaultProjectId={project.id}
      />

      <DocumentUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        defaultProjectId={project.id}
        defaultSection="project"
      />

      <FilePreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
