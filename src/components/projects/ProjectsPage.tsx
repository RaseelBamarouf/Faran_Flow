import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  Columns3,
} from 'lucide-react';
import { getEffectiveProjectStatus, useApp } from '../../context/AppContext';
import { PriorityLevel, Project, ProjectStatus } from '../../types';
import {
  PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
  UI_STRINGS,
  tLabel,
} from '../../i18n/translations';
import { ProjectStatusBadge, PriorityBadge } from '../shared/StatusBadge';
import { ProgressBar } from '../shared/ProgressBar';
import { ProjectFormModal } from './ProjectFormModal';
import { PrintReportModal } from '../shared/PrintReportModal';
import { exportToExcelCSV } from '../../utils/exportUtils';

type ViewMode = 'table' | 'cards' | 'kanban';
type SortField = 'plannedDeliveryDate' | 'plannedStartDate' | 'actualProgress';

const KANBAN_STATUSES: ProjectStatus[] = [
  'draft',
  'awaiting_approval',
  'not_started',
  'in_progress',
  'on_hold',
  'delayed',
  'completed',
  'closed',
];

export const ProjectsPage: React.FC = () => {
  const {
    language,
    projects,
    clients,
    employees,
    settings,
    route,
    navigate,
    updateProject,
    showToast,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [viewMode, setViewMode] = useState<ViewMode>(settings.defaultProjectView || 'table');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(route.filter?.status || 'all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [managerFilter, setManagerFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>(route.filter?.priority || 'all');

  const [sortField, setSortField] = useState<SortField>('plannedDeliveryDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  // Sync incoming filter from KPI clicks
  useEffect(() => {
    if (route.filter?.status) {
      setStatusFilter(route.filter.status);
      setPage(1);
    }
    if (route.filter?.priority) {
      setPriorityFilter(route.filter.priority);
      setPage(1);
    }
  }, [route.filter]);

  const projectTypes = useMemo(
    () => Array.from(new Set(projects.map((p) => (isAr ? p.projectTypeAr : p.projectTypeEn)))),
    [projects, isAr]
  );

  const enrichedProjects = useMemo(() => {
    return projects.map((p) => ({
      ...p,
      effectiveStatus: getEffectiveProjectStatus(p, settings.autoFlagOverdue),
    }));
  }, [projects, settings.autoFlagOverdue]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedProjects
      .filter((p) => {
        if (q) {
          const hit =
            p.id.toLowerCase().includes(q) ||
            p.nameAr.toLowerCase().includes(q) ||
            p.nameEn.toLowerCase().includes(q) ||
            p.cityAr.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (statusFilter !== 'all') {
          if (statusFilter === 'completed') {
            if (p.effectiveStatus !== 'completed' && p.effectiveStatus !== 'closed') return false;
          } else if (p.effectiveStatus !== statusFilter) {
            return false;
          }
        }
        if (typeFilter !== 'all') {
          const pt = isAr ? p.projectTypeAr : p.projectTypeEn;
          if (pt !== typeFilter) return false;
        }
        if (clientFilter !== 'all' && p.clientId !== clientFilter) return false;
        if (managerFilter !== 'all' && p.managerId !== managerFilter) return false;
        if (priorityFilter !== 'all' && p.priority !== priorityFilter) return false;
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'actualProgress') {
          cmp = a.actualProgress - b.actualProgress;
        } else {
          cmp = (a[sortField] || '').localeCompare(b[sortField] || '');
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [
    enrichedProjects,
    searchQuery,
    statusFilter,
    typeFilter,
    clientFilter,
    managerFilter,
    priorityFilter,
    sortField,
    sortDir,
    isAr,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const paginatedProjects = filteredProjects.slice((page - 1) * pageSize, page * pageSize);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setTypeFilter('all');
    setClientFilter('all');
    setManagerFilter('all');
    setPriorityFilter('all');
    setPage(1);
  };

  const hasActiveFilters =
    searchQuery ||
    statusFilter !== 'all' ||
    typeFilter !== 'all' ||
    clientFilter !== 'all' ||
    managerFilter !== 'all' ||
    priorityFilter !== 'all';

  const getClientName = (id: string) => {
    const c = clients.find((x) => x.id === id);
    return c ? (isAr ? c.organizationNameAr : c.organizationNameEn).split('(')[0].trim() : '-';
  };

  const getManagerName = (id: string) => {
    const e = employees.find((x) => x.id === id);
    return e ? (isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim() : '-';
  };

  const handleExportExcel = () => {
    const headers = isAr
      ? [
          'رقم المشروع',
          'اسم المشروع',
          'العميل',
          'نوع المشروع',
          'المدينة',
          'مدير المشروع',
          'تاريخ البداية',
          'تاريخ التسليم',
          'نسبة الإنجاز',
          'الأولوية',
          'الحالة',
        ]
      : [
          'Project ID',
          'Project Name',
          'Client',
          'Type',
          'City',
          'Manager',
          'Start Date',
          'Delivery Date',
          'Progress',
          'Priority',
          'Status',
        ];

    const rows = filteredProjects.map((p) => [
      p.id,
      isAr ? p.nameAr : p.nameEn,
      getClientName(p.clientId),
      isAr ? p.projectTypeAr : p.projectTypeEn,
      isAr ? p.cityAr : p.cityEn,
      getManagerName(p.managerId),
      p.plannedStartDate,
      p.plannedDeliveryDate,
      `${p.actualProgress}%`,
      tLabel(PRIORITY_LABELS[p.priority], language),
      tLabel(PROJECT_STATUS_LABELS[p.effectiveStatus], language),
    ]);

    exportToExcelCSV('jibal_faran_projects.csv', headers, rows);
    showToast(isAr ? 'تم تصدير ملف Excel بنجاح' : 'Excel CSV exported');
  };

  const handleStatusChangeFromKanban = (projectId: string, newStatus: ProjectStatus) => {
    const res = updateProject(projectId, { status: newStatus });
    if (!res.ok) {
      showToast(isAr ? res.errorAr || '' : res.errorEn || '', 'error');
    } else {
      showToast(isAr ? 'تم تحديث حالة المشروع' : 'Project status updated');
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'إدارة المشاريع' : 'Project Portfolio Management'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? `إجمالي المشاريع المعروضة: ${filteredProjects.length} من أصل ${projects.length}`
              : `Showing ${filteredProjects.length} of ${projects.length} projects`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{ui.exportExcel}</span>
          </button>

          <button
            type="button"
            onClick={() => setPdfModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-red-600" />
            <span>{ui.exportPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#E3BE76]" />
            <span>{ui.newProject}</span>
          </button>
        </div>
      </div>

      {/* Filters & View Switcher Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={
                isAr ? 'بحث باسم المشروع أو رقم المشروع (JF-2026)...' : 'Search by name or project ID...'
              }
              className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white focus:border-[#1D4E89]"
            />
          </div>

          {/* Display Modes */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{isAr ? 'جدول' : 'Table'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{isAr ? 'بطاقات' : 'Cards'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'kanban'
                    ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>{isAr ? 'كانبان' : 'Kanban'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 5 Filter Selects + Sorting + Clear */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">{isAr ? 'كل الحالات' : 'All Statuses'}</option>
            {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((st) => (
              <option key={st} value={st}>
                {tLabel(PROJECT_STATUS_LABELS[st], language)}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">{isAr ? 'كل الأنواع' : 'All Types'}</option>
            {projectTypes.map((pt) => (
              <option key={pt} value={pt}>
                {pt}
              </option>
            ))}
          </select>

          <select
            value={clientFilter}
            onChange={(e) => {
              setClientFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">{isAr ? 'كل العملاء' : 'All Clients'}</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {(isAr ? c.organizationNameAr : c.organizationNameEn).split('(')[0].trim()}
              </option>
            ))}
          </select>

          <select
            value={managerFilter}
            onChange={(e) => {
              setManagerFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">{isAr ? 'كل مديري المشاريع' : 'All Managers'}</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {(isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim()}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">{isAr ? 'كل الأولويات' : 'All Priorities'}</option>
            {(Object.keys(PRIORITY_LABELS) as PriorityLevel[]).map((pr) => (
              <option key={pr} value={pr}>
                {tLabel(PRIORITY_LABELS[pr], language)}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="flex-1 px-2 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="plannedDeliveryDate">{isAr ? 'ترتيب: تاريخ التسليم' : 'Sort: Delivery'}</option>
              <option value="plannedStartDate">{isAr ? 'ترتيب: تاريخ البداية' : 'Sort: Start'}</option>
              <option value="actualProgress">{isAr ? 'ترتيب: نسبة الإنجاز' : 'Sort: Progress'}</option>
            </select>
            <button
              type="button"
              onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              title={isAr ? 'عكس الترتيب' : 'Toggle sort direction'}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{ui.clearFilters}</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <FolderKanban className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {isAr ? 'لا توجد مشاريع مطابقة لمعايير التصفية' : 'No projects match your current filters'}
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            {isAr ? 'جرّب مسح الفلاتر أو إضافة مشروع جديد' : 'Try clearing filters or adding a new project'}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
          >
            {ui.clearFilters}
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'رقم المشروع' : 'ID'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'اسم المشروع' : 'Project Name'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'العميل' : 'Client'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'نوع المشروع' : 'Type'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'المدينة' : 'City'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'مدير المشروع' : 'Manager'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'تاريخ البداية' : 'Start Date'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'تاريخ التسليم' : 'Delivery Date'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap min-w-[125px]">
                    {isAr ? 'نسبة الإنجاز' : 'Progress'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'الأولوية' : 'Priority'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                    {isAr ? 'الحالة' : 'Status'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedProjects.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate('project-details', { projectId: p.id })}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-mono text-slate-500 whitespace-nowrap">{p.id}</td>
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100 max-w-[220px] truncate">
                      {isAr ? p.nameAr : p.nameEn}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-[170px] truncate">
                      {getClientName(p.clientId)}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {isAr ? p.projectTypeAr : p.projectTypeEn}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {isAr ? p.cityAr : p.cityEn}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {getManagerName(p.managerId)}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {p.plannedStartDate}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {p.plannedDeliveryDate}
                    </td>
                    <td className="py-3 px-3">
                      <ProgressBar
                        value={p.actualProgress}
                        planned={p.plannedProgress}
                        delayed={p.effectiveStatus === 'delayed'}
                        compact
                      />
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <PriorityBadge priority={p.priority} lang={language} />
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <ProjectStatusBadge status={p.effectiveStatus} lang={language} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="tabular-nums">
              {isAr
                ? `صفحة ${page} من ${totalPages} (${filteredProjects.length} مشروع)`
                : `Page ${page} of ${totalPages} (${filteredProjects.length} projects)`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        /* CARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {paginatedProjects.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate('project-details', { projectId: p.id })}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-[#1D4E89]/60 cursor-pointer transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-mono">{p.id}</span>
                  <span>
                    {isAr ? p.cityAr : p.cityEn} · {isAr ? p.categoryAr : p.categoryEn}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug mb-1.5">
                  {isAr ? p.nameAr : p.nameEn}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                  {isAr ? p.descriptionAr : p.descriptionEn}
                </p>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                  <div>
                    <span className="text-slate-400">{isAr ? 'العميل:' : 'Client:'}</span>{' '}
                    {getClientName(p.clientId)}
                  </div>
                  <div>
                    <span className="text-slate-400">{isAr ? 'مدير المشروع:' : 'PM:'}</span>{' '}
                    {getManagerName(p.managerId)}
                  </div>
                  <div className="tabular-nums">
                    <span className="text-slate-400">{isAr ? 'التسليم:' : 'Delivery:'}</span>{' '}
                    {p.plannedDeliveryDate}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <ProgressBar
                  value={p.actualProgress}
                  planned={p.plannedProgress}
                  delayed={p.effectiveStatus === 'delayed'}
                />
                <div className="flex items-center justify-between gap-2">
                  <ProjectStatusBadge status={p.effectiveStatus} lang={language} />
                  <PriorityBadge priority={p.priority} lang={language} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* KANBAN VIEW */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_STATUSES.map((colStatus) => {
            const colItems = filteredProjects.filter((p) => p.effectiveStatus === colStatus);
            return (
              <div
                key={colStatus}
                className="w-72 shrink-0 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-col max-h-[680px]"
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <ProjectStatusBadge status={colStatus} lang={language} />
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    {colItems.length}
                  </span>
                </div>
                <div className="space-y-2.5 overflow-y-auto flex-1 pe-0.5">
                  {colItems.length === 0 ? (
                    <div className="py-6 text-center text-[11px] text-slate-400">
                      {isAr ? 'لا توجد مشاريع' : 'No projects'}
                    </div>
                  ) : (
                    colItems.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span className="font-mono">{p.id}</span>
                          <PriorityBadge priority={p.priority} lang={language} />
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('project-details', { projectId: p.id })}
                          className="text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#1D4E89] text-start block w-full"
                        >
                          {isAr ? p.nameAr : p.nameEn}
                        </button>
                        <div className="text-[11px] text-slate-500 truncate">
                          {getManagerName(p.managerId)} · {p.plannedDeliveryDate}
                        </div>
                        <ProgressBar
                          value={p.actualProgress}
                          delayed={p.effectiveStatus === 'delayed'}
                          compact
                        />
                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                          <select
                            value={p.status}
                            onChange={(e) =>
                              handleStatusChangeFromKanban(p.id, e.target.value as ProjectStatus)
                            }
                            className="w-full px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((st) => (
                              <option key={st} value={st}>
                                {tLabel(PROJECT_STATUS_LABELS[st], language)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProjectFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingProject={editingProject}
      />

      <PrintReportModal
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        title={isAr ? 'تقرير محفظة المشاريع — شركة جبال فاران' : 'Jibal Faran Project Portfolio Report'}
        subtitle={`${filteredProjects.length} ${isAr ? 'مشروع' : 'projects'}`}
        headers={
          isAr
            ? ['الرقم', 'المشروع', 'العميل', 'المدينة', 'مدير المشروع', 'التسليم', 'الإنجاز', 'الحالة']
            : ['ID', 'Project', 'Client', 'City', 'Manager', 'Delivery', 'Progress', 'Status']
        }
        rows={filteredProjects.map((p) => [
          p.id,
          isAr ? p.nameAr : p.nameEn,
          getClientName(p.clientId),
          isAr ? p.cityAr : p.cityEn,
          getManagerName(p.managerId),
          p.plannedDeliveryDate,
          `${p.actualProgress}%`,
          tLabel(PROJECT_STATUS_LABELS[p.effectiveStatus], language),
        ])}
      />
    </div>
  );
};
