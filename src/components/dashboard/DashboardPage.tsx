import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Clock,
  FileCheck2,
  FolderKanban,
  PauseCircle,
  PlayCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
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
import { PROJECT_STATUS_LABELS, UI_STRINGS, tLabel } from '../../i18n/translations';
import { ProjectStatusBadge, PriorityBadge } from '../shared/StatusBadge';
import { ProgressBar } from '../shared/ProgressBar';
import { TODAY_ISO } from '../../data/mockData';
import { ProjectStatus } from '../../types';

type AttentionTab = 'delayed' | 'approaching' | 'overdue_tasks' | 'docs_pending' | 'stale';

const STATUS_CHART_COLORS: Record<string, string> = {
  in_progress: '#1D4E89',
  completed: '#16A34A',
  delayed: '#DC2626',
  on_hold: '#78716C',
  not_started: '#64748B',
  awaiting_approval: '#D97706',
  draft: '#94A3B8',
  closed: '#0B1F3A',
  cancelled: '#CBD5E1',
};

export const DashboardPage: React.FC = () => {
  const {
    language,
    projects,
    tasks,
    documents,
    activities,
    employees,
    settings,
    navigate,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];
  const [attentionTab, setAttentionTab] = useState<AttentionTab>('delayed');

  // Consistent computed metrics
  const kpis = useMemo(() => {
    const effectiveProjects = projects.map((p) => ({
      ...p,
      effStatus: getEffectiveProjectStatus(p, settings.autoFlagOverdue),
    }));
    const effectiveTasks = tasks.map((t) => ({
      ...t,
      effStatus: getEffectiveTaskStatus(t),
    }));

    return {
      totalProjects: effectiveProjects.length,
      inProgressProjects: effectiveProjects.filter((p) => p.effStatus === 'in_progress').length,
      completedProjects: effectiveProjects.filter(
        (p) => p.effStatus === 'completed' || p.effStatus === 'closed'
      ).length,
      delayedProjects: effectiveProjects.filter((p) => p.effStatus === 'delayed').length,
      onHoldProjects: effectiveProjects.filter((p) => p.effStatus === 'on_hold').length,
      notStartedProjects: effectiveProjects.filter((p) => p.effStatus === 'not_started').length,
      openTasks: effectiveTasks.filter(
        (t) => t.effStatus !== 'completed' && t.effStatus !== 'cancelled'
      ).length,
      overdueTasks: effectiveTasks.filter((t) => t.effStatus === 'overdue').length,
      pendingDocs: documents.filter((d) => d.status === 'under_review').length,
    };
  }, [projects, tasks, documents, settings.autoFlagOverdue]);

  const kpiCards = [
    {
      label: isAr ? 'إجمالي المشاريع' : 'Total Projects',
      value: kpis.totalProjects,
      sub: isAr ? 'جميع مشاريع المحفظة' : 'All portfolio projects',
      icon: FolderKanban,
      accent: 'text-[#0B1F3A] dark:text-blue-300',
      onClick: () => navigate('projects'),
    },
    {
      label: isAr ? 'المشاريع قيد التنفيذ' : 'In Progress',
      value: kpis.inProgressProjects,
      sub: isAr ? 'مشاريع نشطة حالياً' : 'Currently active',
      icon: PlayCircle,
      accent: 'text-[#1D4E89] dark:text-blue-400',
      onClick: () => navigate('projects', { filter: { status: 'in_progress' } }),
    },
    {
      label: isAr ? 'المشاريع المكتملة' : 'Completed',
      value: kpis.completedProjects,
      sub: isAr ? 'مكتملة ومغلقة' : 'Completed & closed',
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400',
      onClick: () => navigate('projects', { filter: { status: 'completed' } }),
    },
    {
      label: isAr ? 'المشاريع المتأخرة' : 'Delayed Projects',
      value: kpis.delayedProjects,
      sub: isAr ? 'تتطلب معالجة عاجلة' : 'Requires attention',
      icon: AlertTriangle,
      accent: 'text-red-600 dark:text-red-400',
      onClick: () => navigate('projects', { filter: { status: 'delayed' } }),
    },
    {
      label: isAr ? 'المشاريع المعلقة' : 'On Hold',
      value: kpis.onHoldProjects,
      sub: isAr ? 'متوقفة مؤقتاً' : 'Temporarily paused',
      icon: PauseCircle,
      accent: 'text-stone-600 dark:text-stone-400',
      onClick: () => navigate('projects', { filter: { status: 'on_hold' } }),
    },
    {
      label: isAr ? 'لم تبدأ بعد' : 'Not Started',
      value: kpis.notStartedProjects,
      sub: isAr ? 'مجدولة للانطلاق' : 'Scheduled to start',
      icon: Clock,
      accent: 'text-slate-600 dark:text-slate-400',
      onClick: () => navigate('projects', { filter: { status: 'not_started' } }),
    },
    {
      label: isAr ? 'المهام المفتوحة' : 'Open Tasks',
      value: kpis.openTasks,
      sub: isAr ? 'مهام قيد العمل والمراجعة' : 'Active & in review',
      icon: CheckSquare,
      accent: 'text-[#1D4E89] dark:text-blue-400',
      onClick: () => navigate('tasks', { filter: { status: 'open' } }),
    },
    {
      label: isAr ? 'المهام المتأخرة' : 'Overdue Tasks',
      value: kpis.overdueTasks,
      sub: isAr ? 'تجاوزت موعد التسليم' : 'Past due date',
      icon: CalendarClock,
      accent: 'text-red-600 dark:text-red-400',
      onClick: () => navigate('tasks', { filter: { status: 'overdue' } }),
    },
    {
      label: isAr ? 'مستندات بانتظار الاعتماد' : 'Docs Awaiting Approval',
      value: kpis.pendingDocs,
      sub: isAr ? 'قيد المراجعة الفنية' : 'Under technical review',
      icon: FileCheck2,
      accent: 'text-[#A67C37] dark:text-amber-400',
      onClick: () => navigate('documents', { filter: { status: 'under_review' } }),
    },
  ];

  // Chart 1: Project Distribution by Status
  const statusChartData = useMemo(() => {
    const counts: Partial<Record<ProjectStatus, number>> = {};
    projects.forEach((p) => {
      const st = getEffectiveProjectStatus(p, settings.autoFlagOverdue);
      counts[st] = (counts[st] || 0) + 1;
    });
    return (Object.keys(counts) as ProjectStatus[]).map((st) => ({
      key: st,
      name: tLabel(PROJECT_STATUS_LABELS[st], language),
      value: counts[st] || 0,
      color: STATUS_CHART_COLORS[st] || '#64748B',
    }));
  }, [projects, language, settings.autoFlagOverdue]);

  // Chart 2: Project Completion Percentages (top 7 active/key projects)
  const completionChartData = useMemo(() => {
    return projects
      .filter((p) => p.status !== 'cancelled')
      .slice(0, 7)
      .map((p) => ({
        name: (isAr ? p.nameAr : p.nameEn).replace('مشروع ', '').slice(0, 18),
        actual: p.actualProgress,
        planned: p.plannedProgress,
      }));
  }, [projects, isAr]);

  // Chart 3: Monthly Progress Trend (Derived from portfolio average & milestone trajectory)
  const monthlyProgressData = useMemo(() => {
    const avgActual = Math.round(
      projects.reduce((s, p) => s + p.actualProgress, 0) / Math.max(projects.length, 1)
    );
    const months = isAr
      ? ['يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر']
      : ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    const factors = [0.46, 0.57, 0.68, 0.78, 0.89, 1];
    return months.map((m, idx) => ({
      month: m,
      actual: Math.min(100, Math.round(avgActual * factors[idx])),
      planned: Math.min(100, Math.round((avgActual + 8) * factors[idx])),
    }));
  }, [projects, isAr]);

  // Chart 4: Projects by Category
  const categoryChartData = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => {
      const cat = isAr ? p.categoryAr : p.categoryEn;
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({
      name: name.slice(0, 18),
      count,
    }));
  }, [projects, isAr]);

  // Chart 5: Completed vs Delayed by Manager
  const completedVsDelayedData = useMemo(() => {
    const managerIds = Array.from(new Set(projects.map((p) => p.managerId)));
    return managerIds.map((mId) => {
      const emp = employees.find((e) => e.id === mId);
      const managed = projects.filter((p) => p.managerId === mId);
      const completed = managed.filter((p) => {
        const st = getEffectiveProjectStatus(p, settings.autoFlagOverdue);
        return st === 'completed' || st === 'closed';
      }).length;
      const delayed = managed.filter(
        (p) => getEffectiveProjectStatus(p, settings.autoFlagOverdue) === 'delayed'
      ).length;
      const active = managed.filter(
        (p) => getEffectiveProjectStatus(p, settings.autoFlagOverdue) === 'in_progress'
      ).length;
      return {
        name: emp
          ? (isAr ? emp.fullNameAr : emp.fullNameEn).split('(')[0].trim().slice(0, 18)
          : mId,
        completed,
        delayed,
        active,
      };
    });
  }, [projects, employees, isAr, settings.autoFlagOverdue]);

  // Attention items calculation
  const attentionData = useMemo(() => {
    const todayMs = new Date(TODAY_ISO).getTime();
    const warnMs = settings.deadlineWarningDays * 86400000;

    const delayed = projects.filter(
      (p) => getEffectiveProjectStatus(p, settings.autoFlagOverdue) === 'delayed'
    );
    const approaching = projects.filter((p) => {
      const st = getEffectiveProjectStatus(p, settings.autoFlagOverdue);
      if (['completed', 'closed', 'cancelled', 'delayed'].includes(st)) return false;
      const diff = new Date(p.plannedDeliveryDate).getTime() - todayMs;
      return diff >= 0 && diff <= warnMs;
    });
    const projectsWithOverdueTasks = projects.filter((p) =>
      tasks.some((t) => t.projectId === p.id && getEffectiveTaskStatus(t) === 'overdue')
    );
    const docsPending = documents.filter((d) => d.status === 'under_review');
    const staleProjects = projects.filter((p) => {
      const st = getEffectiveProjectStatus(p, settings.autoFlagOverdue);
      if (['completed', 'closed', 'cancelled'].includes(st)) return false;
      const daysSince = (todayMs - new Date(p.lastUpdated).getTime()) / 86400000;
      return daysSince >= 15;
    });

    return {
      delayed,
      approaching,
      overdue_tasks: projectsWithOverdueTasks,
      docs_pending: docsPending,
      stale: staleProjects,
    };
  }, [projects, tasks, documents, settings.autoFlagOverdue, settings.deadlineWarningDays]);

  // Upcoming Deadlines (Combined Projects & Tasks)
  const upcomingDeadlines = useMemo(() => {
    const items: Array<{
      id: string;
      kind: 'project' | 'task';
      title: string;
      date: string;
      priority: 'low' | 'medium' | 'high' | 'urgent';
      progress: number;
      targetPage: 'project-details' | 'tasks';
      targetId: string;
    }> = [];

    projects.forEach((p) => {
      const st = getEffectiveProjectStatus(p, settings.autoFlagOverdue);
      if (!['completed', 'closed', 'cancelled'].includes(st)) {
        items.push({
          id: p.id,
          kind: 'project',
          title: isAr ? p.nameAr : p.nameEn,
          date: p.plannedDeliveryDate,
          priority: p.priority,
          progress: p.actualProgress,
          targetPage: 'project-details',
          targetId: p.id,
        });
      }
    });

    tasks.forEach((t) => {
      const st = getEffectiveTaskStatus(t);
      if (st !== 'completed' && st !== 'cancelled') {
        items.push({
          id: t.id,
          kind: 'task',
          title: isAr ? t.titleAr : t.titleEn,
          date: t.dueDate,
          priority: t.priority,
          progress: t.completionPercentage,
          targetPage: 'tasks',
          targetId: t.id,
        });
      }
    });

    return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 7);
  }, [projects, tasks, isAr, settings.autoFlagOverdue]);

  return (
    <div className="space-y-6">
      {/* Page Title & Prototype Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'لوحة التحكم التنفيذية' : 'Executive Portfolio Dashboard'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {ui.demoBanner}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {isAr ? 'استعراض كافة المشاريع' : 'View All Projects'}
          </button>
          <button
            type="button"
            onClick={() => navigate('reports')}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap"
          >
            {isAr ? 'مركز التقارير' : 'Reports Center'}
          </button>
        </div>
      </div>

      {/* A. 9 Executive KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <button
              key={idx}
              type="button"
              onClick={card.onClick}
              className="group text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-[#1D4E89]/50 dark:hover:border-blue-500/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {card.label}
                  </span>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    {card.value}
                  </div>
                </div>
                <div className={`p-2 rounded-lg bg-slate-50 dark:bg-slate-800 ${card.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                <span>{card.sub}</span>
                <span className="inline-flex items-center gap-1 text-[#1D4E89] dark:text-blue-400 opacity-80 group-hover:opacity-100">
                  <span>{isAr ? 'عرض' : 'View'}</span>
                  {isAr ? (
                    <ArrowUpLeft className="w-3 h-3" />
                  ) : (
                    <ArrowUpRight className="w-3 h-3" />
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* B. Charts Row 1 (Status Distribution + Completion % + Monthly Trend) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 1. Project Distribution by Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {isAr ? 'توزيع المشاريع حسب الحالة' : 'Projects by Status'}
          </h2>
          <p className="text-[11px] text-slate-500 mb-4">
            {isAr ? 'توزيع محفظة المشاريع الحالية' : 'Current portfolio status breakdown'}
          </p>
          <div className="h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {statusChartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2">
            {statusChartData.map((item) => (
              <div key={item.key} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-600 dark:text-slate-300 truncate">{item.name}</span>
                </div>
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Project Completion Percentages */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {isAr ? 'نسب إنجاز المشاريع (المخطط مقابل الفعلي)' : 'Project Completion (Planned vs Actual)'}
          </h2>
          <p className="text-[11px] text-slate-500 mb-4">
            {isAr ? 'مقارنة نسب التقدم لأبرز المشاريع' : 'Progress comparison across key projects'}
          </p>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionChartData} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={105} tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar
                  dataKey="planned"
                  name={isAr ? 'المخطط %' : 'Planned %'}
                  fill="#CBD5E1"
                  radius={[0, 3, 3, 0]}
                  barSize={8}
                />
                <Bar
                  dataKey="actual"
                  name={isAr ? 'الفعلي %' : 'Actual %'}
                  fill="#1D4E89"
                  radius={[0, 3, 3, 0]}
                  barSize={8}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Monthly Project Progress */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {isAr ? 'معدل التقدم الشهري للمشاريع' : 'Monthly Portfolio Progress'}
          </h2>
          <p className="text-[11px] text-slate-500 mb-4">
            {isAr ? 'تطور متوسط الإنجاز خلال النصف الثاني 2026' : 'Average progress trend H2 2026'}
          </p>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyProgressData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area
                  type="monotone"
                  dataKey="planned"
                  name={isAr ? 'المخطط' : 'Planned'}
                  stroke="#A67C37"
                  fill="#A67C37"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name={isAr ? 'الفعلي' : 'Actual'}
                  stroke="#0B1F3A"
                  fill="#1D4E89"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* B. Charts Row 2 (Projects by Category + Completed vs Delayed) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 4. Projects by Category */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {isAr ? 'المشاريع حسب التصنيف الهندسي' : 'Projects by Category'}
          </h2>
          <p className="text-[11px] text-slate-500 mb-4">
            {isAr ? 'تنوع المجالات الاستشارية والهندسية' : 'Engineering & consulting sectors'}
          </p>
          <div className="h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 5, right: 12, left: -18, bottom: 18 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-12} textAnchor="end" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Bar
                  dataKey="count"
                  name={isAr ? 'عدد المشاريع' : 'Projects'}
                  fill="#0B1F3A"
                  radius={[4, 4, 0, 0]}
                  barSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Completed vs Delayed by Project Manager */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {isAr ? 'المشاريع المكتملة مقابل المتأخرة والنشطة' : 'Completed vs Delayed & Active Projects'}
          </h2>
          <p className="text-[11px] text-slate-500 mb-4">
            {isAr ? 'مؤشر الأداء حسب مديري المشاريع' : 'Portfolio status by project manager'}
          </p>
          <div className="h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completedVsDelayedData} margin={{ top: 5, right: 12, left: -18, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar
                  dataKey="active"
                  name={isAr ? 'قيد التنفيذ' : 'In Progress'}
                  fill="#1D4E89"
                  radius={[3, 3, 0, 0]}
                  barSize={16}
                />
                <Bar
                  dataKey="completed"
                  name={isAr ? 'مكتمل/مغلق' : 'Completed'}
                  fill="#16A34A"
                  radius={[3, 3, 0, 0]}
                  barSize={16}
                />
                <Bar
                  dataKey="delayed"
                  name={isAr ? 'متأخر' : 'Delayed'}
                  fill="#DC2626"
                  radius={[3, 3, 0, 0]}
                  barSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* D. Projects Requiring Attention & C. Recent Activities */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Projects Requiring Attention (2 cols) */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isAr ? 'مشاريع وعناصر تتطلب الانتباه' : 'Items Requiring Management Attention'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isAr
                  ? 'رصد تلقائي للتأخيرات والمواعيد القريبة والاعتمادات المعلقة'
                  : 'Automated tracking of delays, deadlines, and pending approvals'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto mb-4">
            {[
              {
                id: 'delayed' as AttentionTab,
                ar: `متأخرة (${attentionData.delayed.length})`,
                en: `Delayed (${attentionData.delayed.length})`,
              },
              {
                id: 'approaching' as AttentionTab,
                ar: `قريبة التسليم (${attentionData.approaching.length})`,
                en: `Approaching (${attentionData.approaching.length})`,
              },
              {
                id: 'overdue_tasks' as AttentionTab,
                ar: `بها مهام متأخرة (${attentionData.overdue_tasks.length})`,
                en: `Overdue Tasks (${attentionData.overdue_tasks.length})`,
              },
              {
                id: 'docs_pending' as AttentionTab,
                ar: `مستندات للاعتماد (${attentionData.docs_pending.length})`,
                en: `Docs Pending (${attentionData.docs_pending.length})`,
              },
              {
                id: 'stale' as AttentionTab,
                ar: `دون تحديث حديث (${attentionData.stale.length})`,
                en: `No Recent Update (${attentionData.stale.length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAttentionTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  attentionTab === tab.id
                    ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
            {attentionTab === 'docs_pending' ? (
              attentionData.docs_pending.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  {isAr ? 'لا توجد مستندات بانتظار الاعتماد' : 'No documents awaiting approval'}
                </div>
              ) : (
                attentionData.docs_pending.map((doc) => {
                  const proj = projects.find((p) => p.id === doc.projectId);
                  return (
                    <div
                      key={doc.id}
                      className="py-3 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-lg"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {isAr ? doc.nameAr : doc.nameEn}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {proj ? (isAr ? proj.nameAr : proj.nameEn) : ''} · {doc.fileFormat} ·{' '}
                          {doc.uploadedAt}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('documents', { filter: { documentId: doc.id } })}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-[#1D4E89] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 whitespace-nowrap shrink-0"
                      >
                        {isAr ? 'مراجعة واعتماد' : 'Review'}
                      </button>
                    </div>
                  );
                })
              )
            ) : attentionData[attentionTab].length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                {isAr ? 'لا توجد مشاريع في هذه القائمة حالياً' : 'No projects in this category'}
              </div>
            ) : (
              attentionData[attentionTab].map((proj) => {
                const effStatus = getEffectiveProjectStatus(proj, settings.autoFlagOverdue);
                const pm = employees.find((e) => e.id === proj.managerId);
                return (
                  <div
                    key={proj.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400">{proj.id}</span>
                        <button
                          type="button"
                          onClick={() => navigate('project-details', { projectId: proj.id })}
                          className="text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#1D4E89] truncate"
                        >
                          {isAr ? proj.nameAr : proj.nameEn}
                        </button>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {pm ? (isAr ? pm.fullNameAr : pm.fullNameEn).split('(')[0] : ''} ·{' '}
                        {isAr ? 'التسليم:' : 'Due:'}{' '}
                        <span className="tabular-nums">{proj.plannedDeliveryDate}</span> ·{' '}
                        {isAr ? 'آخر تحديث:' : 'Updated:'}{' '}
                        <span className="tabular-nums">{proj.lastUpdated}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-28">
                        <ProgressBar
                          value={proj.actualProgress}
                          delayed={effStatus === 'delayed'}
                          compact
                        />
                      </div>
                      <ProjectStatusBadge status={effStatus} lang={language} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* C. Recent Activities Timeline */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            {isAr ? 'النشاطات الأخيرة' : 'Recent Activities'}
          </h2>
          <p className="text-[11px] text-slate-500 mb-4">
            {isAr ? 'أحدث التحديثات على المشاريع والمستندات' : 'Latest project and document updates'}
          </p>
          <div className="space-y-4 max-h-[340px] overflow-y-auto pe-1">
            {activities.slice(0, 7).map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0"
              >
                <div className="w-2 h-2 rounded-full bg-[#A67C37] mt-1.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {isAr ? act.titleAr : act.titleEn}
                    </span>
                    <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                      {act.timestamp.split(' ')[0]}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {isAr ? act.descriptionAr : act.descriptionEn}
                  </p>
                  {act.projectId && (
                    <button
                      type="button"
                      onClick={() => navigate('project-details', { projectId: act.projectId })}
                      className="text-[11px] font-medium text-[#1D4E89] dark:text-blue-400 hover:underline mt-1"
                    >
                      {isAr ? `فتح المشروع ${act.projectId}` : `Open ${act.projectId}`}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Upcoming Deadlines Compact Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isAr ? 'المواعيد النهائية القادمة (المشاريع والمهام)' : 'Upcoming Project & Task Deadlines'}
            </h2>
            <p className="text-[11px] text-slate-500">
              {isAr
                ? 'ترتيب زمني لأقرب مواعيد التسليم المفتوحة'
                : 'Chronological schedule of nearest open deadlines'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('timeline')}
            className="text-xs font-medium text-[#1D4E89] dark:text-blue-400 hover:underline"
          >
            {isAr ? 'عرض الجدول الزمني الكامل' : 'Full Timeline'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3 text-start font-medium">{isAr ? 'المرجع' : 'Ref'}</th>
                <th className="py-2.5 px-3 text-start font-medium">{isAr ? 'النوع' : 'Type'}</th>
                <th className="py-2.5 px-3 text-start font-medium">{isAr ? 'العنوان' : 'Title'}</th>
                <th className="py-2.5 px-3 text-start font-medium">{isAr ? 'تاريخ التسليم' : 'Due Date'}</th>
                <th className="py-2.5 px-3 text-start font-medium">{isAr ? 'الأولوية' : 'Priority'}</th>
                <th className="py-2.5 px-3 text-start font-medium w-40">{isAr ? 'الإنجاز' : 'Progress'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingDeadlines.map((item) => {
                const isPast = item.date < TODAY_ISO;
                return (
                  <tr
                    key={`${item.kind}-${item.id}`}
                    onClick={() =>
                      item.targetPage === 'project-details'
                        ? navigate('project-details', { projectId: item.targetId })
                        : navigate('tasks', { filter: { taskId: item.targetId } })
                    }
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">
                      {item.id}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.kind === 'project'
                        ? isAr
                          ? 'مشروع'
                          : 'Project'
                        : isAr
                          ? 'مهمة'
                          : 'Task'}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                      {item.title}
                    </td>
                    <td
                      className={`py-2.5 px-3 tabular-nums whitespace-nowrap font-medium ${
                        isPast ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.date}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <PriorityBadge priority={item.priority} lang={language} />
                    </td>
                    <td className="py-2.5 px-3">
                      <ProgressBar value={item.progress} delayed={isPast} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
