import React, { useMemo, useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getEffectiveProjectStatus,
  getEffectiveTaskStatus,
  useApp,
} from '../../context/AppContext';
import {
  DOCUMENT_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  TASK_STATUS_LABELS,
  UI_STRINGS,
  tLabel,
} from '../../i18n/translations';
import { ProjectStatus } from '../../types';
import { exportToExcelCSV } from '../../utils/exportUtils';
import { PrintReportModal } from '../shared/PrintReportModal';

type ReportType =
  | 'all_projects'
  | 'completed_projects'
  | 'delayed_projects'
  | 'completion_rates'
  | 'open_overdue_tasks'
  | 'team_performance'
  | 'documents_approvals';

const REPORT_DEFINITIONS: Array<{ id: ReportType; ar: string; en: string }> = [
  { id: 'all_projects', ar: '1. تقرير حالة جميع المشاريع', en: '1. All Projects Status Report' },
  { id: 'completed_projects', ar: '2. تقرير المشاريع المكتملة', en: '2. Completed Projects Report' },
  { id: 'delayed_projects', ar: '3. تقرير المشاريع المتأخرة', en: '3. Delayed Projects Report' },
  { id: 'completion_rates', ar: '4. تقرير نسب الإنجاز', en: '4. Completion Percentages Report' },
  { id: 'open_overdue_tasks', ar: '5. تقرير المهام المفتوحة والمتأخرة', en: '5. Open & Overdue Tasks Report' },
  { id: 'team_performance', ar: '6. تقرير أداء فرق العمل', en: '6. Team Performance Report' },
  { id: 'documents_approvals', ar: '7. تقرير المستندات والاعتمادات', en: '7. Documents & Approvals Report' },
];

export const ReportsPage: React.FC = () => {
  const {
    language,
    projects,
    tasks,
    documents,
    employees,
    clients,
    settings,
    showToast,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [reportType, setReportType] = useState<ReportType>('all_projects');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('all');
  const [managerFilter, setManagerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pdfOpen, setPdfOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    return projects
      .map((p) => ({ ...p, effStatus: getEffectiveProjectStatus(p, settings.autoFlagOverdue) }))
      .filter((p) => {
        if (projectFilter !== 'all' && p.id !== projectFilter) return false;
        if (clientFilter !== 'all' && p.clientId !== clientFilter) return false;
        if (managerFilter !== 'all' && p.managerId !== managerFilter) return false;
        if (statusFilter !== 'all' && p.effStatus !== statusFilter) return false;
        if (dateFrom && p.plannedDeliveryDate < dateFrom) return false;
        if (dateTo && p.plannedDeliveryDate > dateTo) return false;
        return true;
      });
  }, [projects, projectFilter, clientFilter, managerFilter, statusFilter, dateFrom, dateTo, settings.autoFlagOverdue]);

  const getClientName = (id: string) => {
    const c = clients.find((x) => x.id === id);
    return c ? (isAr ? c.organizationNameAr : c.organizationNameEn).split('(')[0].trim() : '-';
  };

  const getEmployeeName = (id: string) => {
    const e = employees.find((x) => x.id === id);
    return e ? (isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim() : '-';
  };

  // Compute current report headers, rows, summary cards, and chart series
  const reportData = useMemo(() => {
    if (reportType === 'all_projects' || reportType === 'completed_projects' || reportType === 'delayed_projects' || reportType === 'completion_rates') {
      const subset =
        reportType === 'completed_projects'
          ? filteredProjects.filter((p) => p.effStatus === 'completed' || p.effStatus === 'closed')
          : reportType === 'delayed_projects'
            ? filteredProjects.filter((p) => p.effStatus === 'delayed')
            : filteredProjects;

      const avgActual = Math.round(
        subset.reduce((s, p) => s + p.actualProgress, 0) / Math.max(subset.length, 1)
      );
      const avgPlanned = Math.round(
        subset.reduce((s, p) => s + p.plannedProgress, 0) / Math.max(subset.length, 1)
      );

      const headers = isAr
        ? ['الرقم', 'المشروع', 'العميل', 'مدير المشروع', 'التسليم المخطط', 'المخطط %', 'الفعلي %', 'الحالة']
        : ['ID', 'Project', 'Client', 'Manager', 'Delivery', 'Planned %', 'Actual %', 'Status'];

      const rows = subset.map((p) => [
        p.id,
        isAr ? p.nameAr : p.nameEn,
        getClientName(p.clientId),
        getEmployeeName(p.managerId),
        p.plannedDeliveryDate,
        `${p.plannedProgress}%`,
        `${p.actualProgress}%`,
        tLabel(PROJECT_STATUS_LABELS[p.effStatus], language),
      ]);

      const chartData = subset.slice(0, 8).map((p) => ({
        name: (isAr ? p.nameAr : p.nameEn).replace('مشروع ', '').slice(0, 14),
        primary: p.actualProgress,
        secondary: p.plannedProgress,
      }));

      const summary = [
        { label: isAr ? 'عدد المشاريع' : 'Projects Count', value: subset.length },
        { label: isAr ? 'متوسط الإنجاز الفعلي' : 'Avg Actual', value: `${avgActual}%` },
        { label: isAr ? 'متوسط الإنجاز المخطط' : 'Avg Planned', value: `${avgPlanned}%` },
        {
          label: isAr ? 'الفارق العام' : 'Avg Variance',
          value: `${avgActual - avgPlanned >= 0 ? '+' : ''}${avgActual - avgPlanned}%`,
        },
      ];

      return {
        headers,
        rows,
        summary,
        chartData,
        primaryLabel: isAr ? 'الإنجاز الفعلي %' : 'Actual %',
        secondaryLabel: isAr ? 'الإنجاز المخطط %' : 'Planned %',
      };
    }

    if (reportType === 'open_overdue_tasks') {
      const subset = tasks
        .map((t) => ({ ...t, effStatus: getEffectiveTaskStatus(t) }))
        .filter((t) => {
          if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
          if (dateFrom && t.dueDate < dateFrom) return false;
          if (dateTo && t.dueDate > dateTo) return false;
          return t.effStatus !== 'completed' && t.effStatus !== 'cancelled';
        });

      const overdueCount = subset.filter((t) => t.effStatus === 'overdue').length;

      const headers = isAr
        ? ['الرقم', 'المهمة', 'المشروع', 'المكلف', 'تاريخ التسليم', 'الإنجاز', 'الحالة']
        : ['ID', 'Task', 'Project', 'Assignee', 'Due Date', 'Progress', 'Status'];

      const rows = subset.map((t) => [
        t.id,
        isAr ? t.titleAr : t.titleEn,
        t.projectId,
        getEmployeeName(t.assignedToId),
        t.dueDate,
        `${t.completionPercentage}%`,
        tLabel(TASK_STATUS_LABELS[t.effStatus], language),
      ]);

      const chartData = employees.map((e) => ({
        name: (isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim().slice(0, 14),
        primary: subset.filter((t) => t.assignedToId === e.id && t.effStatus !== 'overdue').length,
        secondary: subset.filter((t) => t.assignedToId === e.id && t.effStatus === 'overdue').length,
      }));

      return {
        headers,
        rows,
        summary: [
          { label: isAr ? 'إجمالي المهام المفتوحة' : 'Total Open Tasks', value: subset.length },
          { label: isAr ? 'المهام المتأخرة' : 'Overdue Tasks', value: overdueCount },
          { label: isAr ? 'ضمن الموعد' : 'On Track', value: subset.length - overdueCount },
          {
            label: isAr ? 'متوسط الإنجاز' : 'Avg Progress',
            value: `${Math.round(subset.reduce((s, t) => s + t.completionPercentage, 0) / Math.max(subset.length, 1))}%`,
          },
        ],
        chartData,
        primaryLabel: isAr ? 'مهام قيد العمل' : 'Active Tasks',
        secondaryLabel: isAr ? 'مهام متأخرة' : 'Overdue Tasks',
      };
    }

    if (reportType === 'team_performance') {
      const rows = employees.map((e) => {
        const empTasks = tasks.filter((t) => t.assignedToId === e.id);
        const done = empTasks.filter((t) => getEffectiveTaskStatus(t) === 'completed').length;
        const overdue = empTasks.filter((t) => getEffectiveTaskStatus(t) === 'overdue').length;
        const projs = projects.filter(
          (p) => p.managerId === e.id || p.assignedEmployeeIds.includes(e.id)
        ).length;
        return [
          e.id,
          getEmployeeName(e.id),
          isAr ? e.departmentAr : e.departmentEn,
          projs,
          empTasks.length,
          done,
          overdue,
        ];
      });

      const chartData = employees.map((e) => ({
        name: (isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim().slice(0, 14),
        primary: tasks.filter(
          (t) => t.assignedToId === e.id && getEffectiveTaskStatus(t) === 'completed'
        ).length,
        secondary: tasks.filter(
          (t) => t.assignedToId === e.id && getEffectiveTaskStatus(t) !== 'completed'
        ).length,
      }));

      return {
        headers: isAr
          ? ['الرقم', 'الموظف', 'القسم', 'المشاريع', 'إجمالي المهام', 'المكتملة', 'المتأخرة']
          : ['ID', 'Employee', 'Department', 'Projects', 'Total Tasks', 'Completed', 'Overdue'],
        rows,
        summary: [
          { label: isAr ? 'أعضاء الفريق' : 'Team Size', value: employees.length },
          { label: isAr ? 'إجمالي المهام' : 'Total Tasks', value: tasks.length },
          {
            label: isAr ? 'المهام المكتملة' : 'Completed Tasks',
            value: tasks.filter((t) => getEffectiveTaskStatus(t) === 'completed').length,
          },
          {
            label: isAr ? 'المشاريع النشطة' : 'Active Projects',
            value: projects.filter((p) => p.status === 'in_progress').length,
          },
        ],
        chartData,
        primaryLabel: isAr ? 'مهام مكتملة' : 'Completed',
        secondaryLabel: isAr ? 'مهام مفتوحة' : 'Open',
      };
    }

    // documents_approvals
    const docSubset = documents.filter((d) => {
      if (projectFilter !== 'all' && d.projectId !== projectFilter) return false;
      if (dateFrom && d.uploadedAt < dateFrom) return false;
      if (dateTo && d.uploadedAt > dateTo) return false;
      return true;
    });

    const approvedDocs = docSubset.filter((d) => d.status === 'approved').length;
    const pendingDocs = docSubset.filter((d) => d.status === 'under_review').length;
    const revDocs = docSubset.filter(
      (d) => d.status === 'needs_revision' || d.status === 'rejected'
    ).length;

    const chartData = [
      {
        name: isAr ? 'معتمد' : 'Approved',
        primary: approvedDocs,
        secondary: 0,
      },
      {
        name: isAr ? 'قيد المراجعة' : 'Under Review',
        primary: pendingDocs,
        secondary: 0,
      },
      {
        name: isAr ? 'تعديل/مرفوض' : 'Revision/Rejected',
        primary: revDocs,
        secondary: 0,
      },
    ];

    return {
      headers: isAr
        ? ['الرمز', 'المستند', 'المشروع', 'الصيغة', 'الإصدار', 'تاريخ الرفع', 'الحالة']
        : ['ID', 'Document', 'Project', 'Format', 'Version', 'Uploaded', 'Status'],
      rows: docSubset.map((d) => [
        d.id,
        isAr ? d.nameAr : d.nameEn,
        d.projectId || (isAr ? 'أرشيف الشركة' : 'Company'),
        d.fileFormat,
        d.version,
        d.uploadedAt,
        tLabel(DOCUMENT_STATUS_LABELS[d.status], language),
      ]),
      summary: [
        { label: isAr ? 'إجمالي المستندات' : 'Total Docs', value: docSubset.length },
        { label: isAr ? 'مستندات معتمدة' : 'Approved', value: approvedDocs },
        { label: isAr ? 'بانتظار الاعتماد' : 'Pending Review', value: pendingDocs },
        { label: isAr ? 'تحتاج تعديل/مرفوضة' : 'Revision/Rejected', value: revDocs },
      ],
      chartData,
      primaryLabel: isAr ? 'عدد المستندات' : 'Documents',
      secondaryLabel: '',
    };
  }, [
    reportType,
    filteredProjects,
    tasks,
    documents,
    employees,
    projectFilter,
    dateFrom,
    dateTo,
    isAr,
    language,
  ]);

  const currentReportDef = REPORT_DEFINITIONS.find((r) => r.id === reportType)!;

  const handleExportExcel = () => {
    exportToExcelCSV(`jibal_faran_${reportType}.csv`, reportData.headers, reportData.rows);
    showToast(isAr ? 'تم تصدير التقرير بصيغة Excel' : 'Report exported to Excel CSV');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'مركز التقارير والتحليلات' : 'Reports & Analytics Center'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'تقارير تنفيذية مستخرجة مباشرة من بيانات النموذج الأولي'
              : 'Interactive operational reports generated from centralized prototype data'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{ui.exportExcel}</span>
          </button>
          <button
            type="button"
            onClick={() => setPdfOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#E3BE76]" />
            <span>{ui.exportPdf}</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector + Filters */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-1 h-fit">
          <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[#A67C37]" />
            <span>{isAr ? 'التقارير المتاحة' : 'Available Reports'}</span>
          </div>
          {REPORT_DEFINITIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setReportType(r.id)}
              className={`w-full px-3 py-2.5 text-xs font-medium rounded-lg text-start transition-colors ${
                reportType === r.id
                  ? 'bg-[#1D4E89] text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isAr ? r.ar : r.en}
            </button>
          ))}
        </div>

        <div className="xl:col-span-3 space-y-5">
          {/* Filters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title={isAr ? 'من تاريخ' : 'From date'}
              className="px-2.5 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title={isAr ? 'إلى تاريخ' : 'To date'}
              className="px-2.5 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="all">{isAr ? 'كل المشاريع' : 'All Projects'}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id}
                </option>
              ))}
            </select>
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="all">{isAr ? 'كل العملاء' : 'All Clients'}</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
            <select
              value={managerFilter}
              onChange={(e) => setManagerFilter(e.target.value)}
              className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="all">{isAr ? 'كل المديرين' : 'All Managers'}</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {(isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim()}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
                setProjectFilter('all');
                setClientFilter('all');
                setManagerFilter('all');
                setStatusFilter('all');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{ui.clearFilters}</span>
            </button>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {reportData.summary.map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
              >
                <span className="text-[11px] text-slate-500 block">{item.label}</span>
                <span className="text-xl font-bold text-[#0B1F3A] dark:text-slate-100 tabular-nums mt-1 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {isAr ? currentReportDef.ar : currentReportDef.en}
            </h2>
            <div className="h-60" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData.chartData} margin={{ top: 5, right: 15, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="primary"
                    name={reportData.primaryLabel}
                    fill="#1D4E89"
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  />
                  {reportData.secondaryLabel && (
                    <Bar
                      dataKey="secondary"
                      name={reportData.secondaryLabel}
                      fill="#A67C37"
                      radius={[4, 4, 0, 0]}
                      barSize={20}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Report Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                    {reportData.headers.map((h, idx) => (
                      <th key={idx} className="py-3 px-3 text-start font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {reportData.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={reportData.headers.length}
                        className="py-8 text-center text-slate-400"
                      >
                        {isAr ? 'لا توجد بيانات مطابقة' : 'No matching records'}
                      </td>
                    </tr>
                  ) : (
                    reportData.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="py-2.5 px-3 text-slate-700 dark:text-slate-300 tabular-nums"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <PrintReportModal
        isOpen={pdfOpen}
        onClose={() => setPdfOpen(false)}
        title={isAr ? currentReportDef.ar : currentReportDef.en}
        headers={reportData.headers}
        rows={reportData.rows}
        summaryItems={reportData.summary}
      />
    </div>
  );
};
