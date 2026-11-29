import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarRange,
  Diamond,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { getEffectiveProjectStatus, useApp } from '../../context/AppContext';
import { ProjectPhase } from '../../types';
import { ProjectStatusBadge } from '../shared/StatusBadge';
import { Modal } from '../shared/Modal';
import { TODAY_ISO } from '../../data/mockData';

export const TimelinePage: React.FC = () => {
  const {
    language,
    projects,
    employees,
    settings,
    route,
    updateProjectPhases,
    showToast,
  } = useApp();

  const isAr = language === 'ar';

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    route.filter?.projectId || projects[0]?.id || ''
  );
  const [managerFilter, setManagerFilter] = useState<string>('all');
  const [editPhasesOpen, setEditPhasesOpen] = useState(false);
  const [draftPhases, setDraftPhases] = useState<ProjectPhase[]>([]);

  useEffect(() => {
    if (route.filter?.projectId) {
      setSelectedProjectId(route.filter.projectId);
    }
  }, [route.filter?.projectId]);

  const filteredProjects = useMemo(() => {
    return projects.filter(
      (p) =>
        p.status !== 'cancelled' &&
        (managerFilter === 'all' || p.managerId === managerFilter)
    );
  }, [projects, managerFilter]);

  const activeProject = useMemo(() => {
    return (
      filteredProjects.find((p) => p.id === selectedProjectId) ||
      filteredProjects[0] ||
      projects[0]
    );
  }, [filteredProjects, selectedProjectId, projects]);

  // Compute timeline window for activeProject Gantt chart
  const ganttBounds = useMemo(() => {
    if (!activeProject || activeProject.phases.length === 0) {
      return { minMs: Date.now(), maxMs: Date.now() + 86400000 * 90, months: [] as string[] };
    }
    const allDates = activeProject.phases.flatMap((ph) => [
      new Date(ph.plannedStart).getTime(),
      new Date(ph.plannedEnd).getTime(),
    ]);
    const minMs = Math.min(...allDates);
    const maxMs = Math.max(...allDates, minMs + 30 * 86400000);

    // Build ~6 tick labels across the span
    const ticks: string[] = [];
    const span = maxMs - minMs;
    for (let i = 0; i <= 5; i++) {
      const d = new Date(minMs + (span * i) / 5);
      ticks.push(d.toISOString().slice(0, 7));
    }
    return { minMs, maxMs, months: ticks };
  }, [activeProject]);

  const todayPercent = useMemo(() => {
    const todayMs = new Date(TODAY_ISO).getTime();
    const { minMs, maxMs } = ganttBounds;
    if (todayMs < minMs || todayMs > maxMs) return null;
    return ((todayMs - minMs) / (maxMs - minMs)) * 100;
  }, [ganttBounds]);

  const openPhaseEditor = () => {
    if (!activeProject) return;
    setDraftPhases(activeProject.phases.map((p) => ({ ...p })));
    setEditPhasesOpen(true);
  };

  const handleSavePhases = () => {
    if (!activeProject) return;
    const normalized = draftPhases.map((p, i) => ({ ...p, order: i + 1 }));
    updateProjectPhases(activeProject.id, normalized);
    showToast(isAr ? 'تم تحديث مراحل الجدول الزمني' : 'Timeline phases updated');
    setEditPhasesOpen(false);
  };

  const addCustomPhase = () => {
    if (!activeProject) return;
    setDraftPhases((prev) => [
      ...prev,
      {
        id: `${activeProject.id}-PH-${Date.now()}`,
        order: prev.length + 1,
        nameAr: 'مرحلة مخصصة جديدة',
        nameEn: 'New Custom Phase',
        plannedStart: activeProject.plannedStartDate,
        plannedEnd: activeProject.plannedDeliveryDate,
        progress: 0,
        status: 'not_started',
      },
    ]);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'الجدول الزمني ومخطط جانت' : 'Project Timeline & Interactive Gantt'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'متابعة المراحل الهندسية العشر والمعالم الرئيسية والتقدم المخطط مقابل الفعلي'
              : 'Track 10-stage engineering lifecycle phases, milestones, and planned vs actual progress'}
          </p>
        </div>
        {activeProject && (
          <button
            type="button"
            onClick={openPhaseEditor}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap self-start sm:self-auto"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#E3BE76]" />
            <span>{isAr ? 'تخصيص مراحل المشروع' : 'Customize Project Phases'}</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">
            {isAr ? 'تصفية بمدير المشروع' : 'Filter by Project Manager'}
          </label>
          <select
            value={managerFilter}
            onChange={(e) => setManagerFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="all">{isAr ? 'كل مديري المشاريع' : 'All Project Managers'}</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {(isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim()}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[11px] font-medium text-slate-500 mb-1">
            {isAr ? 'اختيار المشروع لعرض جدوله الزمني' : 'Select Project for Gantt Visualization'}
          </label>
          <select
            value={activeProject?.id || ''}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
          >
            {filteredProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {isAr ? p.nameAr : p.nameEn} ({p.actualProgress}%)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Gantt Chart Card */}
      {activeProject && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[#1D4E89] dark:text-blue-400">
                  {activeProject.id}
                </span>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? activeProject.nameAr : activeProject.nameEn}
                </h2>
              </div>
              <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                {isAr ? 'الفترة:' : 'Span:'} {activeProject.plannedStartDate} →{' '}
                {activeProject.plannedDeliveryDate} · {isAr ? 'المخطط:' : 'Planned:'}{' '}
                {activeProject.plannedProgress}% · {isAr ? 'الفعلي:' : 'Actual:'}{' '}
                {activeProject.actualProgress}%
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ProjectStatusBadge
                status={getEffectiveProjectStatus(activeProject, settings.autoFlagOverdue)}
                lang={language}
              />
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-sm bg-slate-200 dark:bg-slate-700 inline-block" />
              <span>{isAr ? 'المدة المخططة' : 'Planned Duration'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-sm bg-[#1D4E89] inline-block" />
              <span>{isAr ? 'الإنجاز الفعلي' : 'Actual Progress'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-sm bg-red-600 inline-block" />
              <span>{isAr ? 'مرحلة متأخرة' : 'Delayed Phase'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Diamond className="w-3 h-3 text-[#A67C37] fill-[#A67C37]" />
              <span>{isAr ? 'معلم رئيسي (Milestone)' : 'Milestone'}</span>
            </span>
          </div>

          {/* Gantt Grid */}
          <div className="overflow-x-auto">
            <div className="min-w-[780px]">
              {/* Header Row */}
              <div className="grid grid-cols-12 border-b border-slate-200 dark:border-slate-800 pb-2 text-[11px] font-semibold text-slate-500">
                <div className="col-span-4 px-2">{isAr ? 'المرحلة والمعلم' : 'Phase & Milestone'}</div>
                <div className="col-span-2 px-2 text-center">{isAr ? 'التواريخ' : 'Dates'}</div>
                <div className="col-span-6 px-2 flex justify-between tabular-nums" dir="ltr">
                  {ganttBounds.months.map((m, idx) => (
                    <span key={idx}>{m}</span>
                  ))}
                </div>
              </div>

              {/* Phase Rows */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800 relative">
                {activeProject.phases.map((ph) => {
                  const pStart = new Date(ph.plannedStart).getTime();
                  const pEnd = new Date(ph.plannedEnd).getTime();
                  const span = Math.max(ganttBounds.maxMs - ganttBounds.minMs, 1);
                  const leftPct = Math.max(0, ((pStart - ganttBounds.minMs) / span) * 100);
                  const widthPct = Math.max(4, ((pEnd - pStart) / span) * 100);
                  const isDelayed =
                    ph.status === 'delayed' || (ph.plannedEnd < TODAY_ISO && ph.progress < 100);
                  const isWarning =
                    !isDelayed &&
                    ph.progress < 100 &&
                    ph.plannedEnd >= TODAY_ISO &&
                    new Date(ph.plannedEnd).getTime() - new Date(TODAY_ISO).getTime() <=
                      settings.deadlineWarningDays * 86400000;

                  return (
                    <div
                      key={ph.id}
                      className="grid grid-cols-12 items-center py-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <div className="col-span-4 px-2">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-900 dark:text-slate-100">
                          <span className="font-mono text-[11px] text-slate-400">
                            {String(ph.order).padStart(2, '0')}.
                          </span>
                          <span className="truncate">{isAr ? ph.nameAr : ph.nameEn}</span>
                          {isDelayed && (
                            <span
                              title={isAr ? 'مرحلة متأخرة' : 'Delayed'}
                              className="inline-flex shrink-0"
                            >
                              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                            </span>
                          )}
                          {isWarning && (
                            <span
                              title={isAr ? 'قريبة الانتهاء' : 'Approaching deadline'}
                              className="inline-flex shrink-0"
                            >
                              <CalendarRange className="w-3.5 h-3.5 text-amber-600" />
                            </span>
                          )}
                        </div>
                        {ph.milestone && (
                          <div className="flex items-center gap-1 text-[10px] text-[#A67C37] mt-0.5 ps-5">
                            <Diamond className="w-2.5 h-2.5 fill-[#A67C37]" />
                            <span className="truncate">
                              {isAr ? ph.milestone : ph.milestoneEn || ph.milestone}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="col-span-2 px-2 text-center text-[10px] text-slate-500 tabular-nums">
                        <div>{ph.plannedStart}</div>
                        <div>{ph.plannedEnd}</div>
                      </div>

                      <div className="col-span-6 px-2 relative h-7 flex items-center" dir="ltr">
                        {todayPercent !== null && (
                          <div
                            className="absolute top-0 bottom-0 w-px bg-[#A67C37]/70 z-10"
                            style={{ left: `${todayPercent}%` }}
                            title={`Today: ${TODAY_ISO}`}
                          />
                        )}
                        <div
                          className="relative h-5 rounded bg-slate-200 dark:bg-slate-700 overflow-hidden flex items-center"
                          style={{
                            marginLeft: `${leftPct}%`,
                            width: `${Math.min(100 - leftPct, widthPct)}%`,
                          }}
                        >
                          <div
                            className={`h-full transition-all ${
                              ph.progress === 100
                                ? 'bg-emerald-600'
                                : isDelayed
                                  ? 'bg-red-600'
                                  : 'bg-[#1D4E89]'
                            }`}
                            style={{ width: `${ph.progress}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-slate-800 dark:text-slate-100 mix-blend-normal tabular-nums">
                            {ph.progress}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Overview Timeline Summary */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
          {isAr ? 'مقارنة المخطط والفعلي على مستوى المشاريع' : 'Portfolio Planned vs Actual Schedule Comparison'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredProjects.map((p) => {
            const st = getEffectiveProjectStatus(p, settings.autoFlagOverdue);
            const gap = p.actualProgress - p.plannedProgress;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProjectId(p.id)}
                className={`p-3.5 rounded-lg border text-start transition-colors ${
                  activeProject?.id === p.id
                    ? 'border-[#1D4E89] bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {p.id} · {isAr ? p.nameAr : p.nameEn}
                  </span>
                  <ProjectStatusBadge status={st} lang={language} />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>
                    {p.plannedStartDate} → {p.plannedDeliveryDate}
                  </span>
                  <span
                    className={
                      gap < -10
                        ? 'text-red-600 font-semibold'
                        : gap >= 0
                          ? 'text-emerald-600 font-semibold'
                          : 'text-amber-600 font-semibold'
                    }
                  >
                    {isAr ? 'الفارق:' : 'Variance:'} {gap >= 0 ? `+${gap}%` : `${gap}%`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Phase Customization Modal */}
      <Modal
        isOpen={editPhasesOpen}
        onClose={() => setEditPhasesOpen(false)}
        title={isAr ? 'تخصيص مراحل المشروع والجدول الزمني' : 'Customize Project Phases'}
        subtitle={activeProject ? (isAr ? activeProject.nameAr : activeProject.nameEn) : undefined}
        maxWidthClass="max-w-4xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={addCustomPhase}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1D4E89] text-[#1D4E89] dark:text-blue-300"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة مرحلة جديدة' : 'Add Phase'}</span>
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditPhasesOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSavePhases}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
              >
                {isAr ? 'حفظ المراحل' : 'Save Phases'}
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-3 max-h-[55vh] overflow-y-auto">
          {draftPhases.map((ph, idx) => (
            <div
              key={ph.id}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
            >
              <div className="sm:col-span-4">
                <label className="block text-[10px] text-slate-400 mb-0.5">
                  {isAr ? `المرحلة ${idx + 1}` : `Phase ${idx + 1}`}
                </label>
                <input
                  type="text"
                  value={ph.nameAr}
                  onChange={(e) =>
                    setDraftPhases((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, nameAr: e.target.value, nameEn: e.target.value } : x))
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] text-slate-400 mb-0.5">
                  {isAr ? 'البداية' : 'Start'}
                </label>
                <input
                  type="date"
                  value={ph.plannedStart}
                  onChange={(e) =>
                    setDraftPhases((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, plannedStart: e.target.value } : x))
                    )
                  }
                  className="w-full px-2 py-1.5 text-[11px] tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] text-slate-400 mb-0.5">
                  {isAr ? 'النهاية' : 'End'}
                </label>
                <input
                  type="date"
                  value={ph.plannedEnd}
                  onChange={(e) =>
                    setDraftPhases((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, plannedEnd: e.target.value } : x))
                    )
                  }
                  className="w-full px-2 py-1.5 text-[11px] tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[10px] text-slate-400 mb-0.5">
                  {isAr ? `الإنجاز (${ph.progress}%)` : `Progress (${ph.progress}%)`}
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={ph.progress}
                  onChange={(e) =>
                    setDraftPhases((prev) =>
                      prev.map((x, i) =>
                        i === idx
                          ? {
                              ...x,
                              progress: Number(e.target.value),
                              status:
                                Number(e.target.value) === 100
                                  ? 'completed'
                                  : Number(e.target.value) > 0
                                    ? 'in_progress'
                                    : 'not_started',
                            }
                          : x
                      )
                    )
                  }
                  className="w-full accent-[#1D4E89]"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDraftPhases((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-red-600"
                  title={isAr ? 'حذف المرحلة' : 'Remove'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
