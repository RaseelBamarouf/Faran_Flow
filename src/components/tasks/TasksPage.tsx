import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Columns3,
  Edit3,
  List,
  MessageSquare,
  Paperclip,
  Plus,
  RotateCcw,
  Search,
  UserCheck,
} from 'lucide-react';
import { getEffectiveTaskStatus, useApp } from '../../context/AppContext';
import { ProjectTask, TaskStatus } from '../../types';
import { TASK_STATUS_LABELS, UI_STRINGS, tLabel } from '../../i18n/translations';
import { PriorityBadge, TaskStatusBadge } from '../shared/StatusBadge';
import { ProgressBar } from '../shared/ProgressBar';
import { TaskFormModal } from './TaskFormModal';
import { Modal } from '../shared/Modal';
import { TODAY_ISO } from '../../data/mockData';

type TaskViewMode = 'table' | 'kanban' | 'my_tasks';

const KANBAN_TASK_STATUSES: TaskStatus[] = [
  'new',
  'assigned',
  'in_progress',
  'awaiting_review',
  'needs_revision',
  'overdue',
  'completed',
];

export const TasksPage: React.FC = () => {
  const {
    language,
    tasks,
    projects,
    employees,
    settings,
    route,
    updateTask,
    addTaskComment,
    showToast,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [viewMode, setViewMode] = useState<TaskViewMode>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>(route.filter?.projectId || 'all');
  const [employeeFilter, setEmployeeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>(route.filter?.status || 'all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('');
  const [myTasksEmployeeId, setMyTasksEmployeeId] = useState<string>(settings.currentEmployeeId);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    route.filter?.taskId || null
  );
  const [commentInput, setCommentInput] = useState('');

  useEffect(() => {
    if (route.filter?.status) setStatusFilter(route.filter.status);
    if (route.filter?.projectId) setProjectFilter(route.filter.projectId);
    if (route.filter?.taskId) setSelectedTaskId(route.filter.taskId);
  }, [route.filter]);

  const enrichedTasks = useMemo(
    () =>
      tasks.map((t) => ({
        ...t,
        effectiveStatus: getEffectiveTaskStatus(t),
      })),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedTasks.filter((t) => {
      if (q) {
        const hit =
          t.id.toLowerCase().includes(q) ||
          t.titleAr.toLowerCase().includes(q) ||
          t.titleEn.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (viewMode === 'my_tasks') {
        if (t.assignedToId !== myTasksEmployeeId) return false;
      } else if (employeeFilter !== 'all' && t.assignedToId !== employeeFilter) {
        return false;
      }
      if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
      if (statusFilter !== 'all') {
        if (statusFilter === 'open') {
          if (t.effectiveStatus === 'completed' || t.effectiveStatus === 'cancelled') return false;
        } else if (t.effectiveStatus !== statusFilter) {
          return false;
        }
      }
      if (dueDateFilter && t.dueDate > dueDateFilter) return false;
      return true;
    });
  }, [
    enrichedTasks,
    searchQuery,
    viewMode,
    myTasksEmployeeId,
    employeeFilter,
    projectFilter,
    statusFilter,
    dueDateFilter,
  ]);

  const selectedTask = useMemo(
    () => enrichedTasks.find((t) => t.id === selectedTaskId) || null,
    [enrichedTasks, selectedTaskId]
  );

  const getProjectName = (id: string) => {
    const p = projects.find((x) => x.id === id);
    return p ? (isAr ? p.nameAr : p.nameEn) : id;
  };

  const getEmployeeName = (id: string) => {
    const e = employees.find((x) => x.id === id);
    return e ? (isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim() : '-';
  };

  const handleAttachFile = (taskId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const size = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    updateTask(taskId, {
      attachments: [
        ...task.attachments,
        {
          id: `TA-${Date.now()}`,
          name: file.name,
          size,
          format: 'PDF',
          uploadedAt: TODAY_ISO,
        },
      ],
    });
    showToast(isAr ? 'تم إرفاق الملف بالمهمة' : 'Attachment added to task');
    e.target.value = '';
  };

  const clearFilters = () => {
    setSearchQuery('');
    setProjectFilter('all');
    setEmployeeFilter('all');
    setStatusFilter('all');
    setDueDateFilter('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'إدارة المهام والتكليفات' : 'Tasks & Assignments'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? `عدد المهام المعروضة: ${filteredTasks.length} مهمة`
              : `Showing ${filteredTasks.length} tasks`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#E3BE76]" />
          <span>{ui.newTask}</span>
        </button>
      </div>

      {/* Filters & View Switcher */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث في المهام أو رقم المهمة...' : 'Search tasks by title or ID...'}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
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
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>{isAr ? 'لوحة كانبان' : 'Kanban'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('my_tasks')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                viewMode === 'my_tasks'
                  ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{isAr ? 'مهام الموظف' : 'My Tasks'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="all">{isAr ? 'كل المشاريع' : 'All Projects'}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {isAr ? p.nameAr : p.nameEn}
              </option>
            ))}
          </select>

          {viewMode === 'my_tasks' ? (
            <select
              value={myTasksEmployeeId}
              onChange={(e) => setMyTasksEmployeeId(e.target.value)}
              className="px-2.5 py-2 text-xs rounded-lg border border-[#1D4E89] bg-blue-50/50 dark:bg-blue-950/30 font-medium"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {isAr ? 'مهام: ' : 'Tasks for: '}
                  {(isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim()}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="all">{isAr ? 'كل الموظفين' : 'All Employees'}</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {(isAr ? e.fullNameAr : e.fullNameEn).split('(')[0].trim()}
                </option>
              ))}
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="all">{isAr ? 'كل الحالات' : 'All Statuses'}</option>
            <option value="open">{isAr ? 'المهام المفتوحة' : 'Open Tasks'}</option>
            {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map((st) => (
              <option key={st} value={st}>
                {tLabel(TASK_STATUS_LABELS[st], language)}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dueDateFilter}
            onChange={(e) => setDueDateFilter(e.target.value)}
            title={isAr ? 'تصفية حتى تاريخ تسليم' : 'Due on or before'}
            className="px-2.5 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{ui.clearFilters}</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <CheckSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {isAr ? 'لا توجد مهام مطابقة' : 'No matching tasks found'}
          </p>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_TASK_STATUSES.map((colStatus) => {
            const colTasks = filteredTasks.filter((t) => t.effectiveStatus === colStatus);
            return (
              <div
                key={colStatus}
                className="w-72 shrink-0 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-col max-h-[660px]"
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <TaskStatusBadge status={colStatus} lang={language} />
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5 overflow-y-auto flex-1 pe-0.5">
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono">{t.id}</span>
                        <PriorityBadge priority={t.priority} lang={language} />
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedTaskId(t.id)}
                        className="text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-[#1D4E89] text-start block w-full"
                      >
                        {isAr ? t.titleAr : t.titleEn}
                      </button>
                      <div className="text-[11px] text-slate-500 truncate">
                        {getProjectName(t.projectId)}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="truncate">{getEmployeeName(t.assignedToId)}</span>
                        <span className="tabular-nums shrink-0">{t.dueDate}</span>
                      </div>
                      <ProgressBar
                        value={t.completionPercentage}
                        delayed={t.effectiveStatus === 'overdue'}
                        compact
                      />
                      <select
                        value={t.status}
                        onChange={(e) => {
                          updateTask(t.id, { status: e.target.value as TaskStatus });
                          showToast(isAr ? 'تم تحديث حالة المهمة' : 'Task status updated');
                        }}
                        className="w-full px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      >
                        {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {tLabel(TASK_STATUS_LABELS[st], language)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الرقم' : 'ID'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المهمة' : 'Task'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المشروع' : 'Project'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المكلف' : 'Assignee'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'تاريخ التسليم' : 'Due Date'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الأولوية' : 'Priority'}</th>
                  <th className="py-3 px-3 text-start font-semibold min-w-[120px]">
                    {isAr ? 'الإنجاز' : 'Progress'}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{ui.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTasks.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 px-3 font-mono text-slate-500 whitespace-nowrap">{t.id}</td>
                    <td className="py-3 px-3 max-w-[230px]">
                      <button
                        type="button"
                        onClick={() => setSelectedTaskId(t.id)}
                        className="font-semibold text-slate-900 dark:text-slate-100 hover:text-[#1D4E89] text-start truncate block w-full"
                      >
                        {isAr ? t.titleAr : t.titleEn}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-[170px] truncate">
                      {getProjectName(t.projectId)}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {getEmployeeName(t.assignedToId)}
                    </td>
                    <td
                      className={`py-3 px-3 tabular-nums whitespace-nowrap ${
                        t.effectiveStatus === 'overdue'
                          ? 'text-red-600 font-semibold'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {t.dueDate}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <PriorityBadge priority={t.priority} lang={language} />
                    </td>
                    <td className="py-3 px-3">
                      <ProgressBar
                        value={t.completionPercentage}
                        delayed={t.effectiveStatus === 'overdue'}
                        compact
                      />
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <TaskStatusBadge status={t.effectiveStatus} lang={language} />
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedTaskId(t.id)}
                          className="px-2.5 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {ui.details}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTask(t);
                            setFormOpen(true);
                          }}
                          className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#1D4E89]"
                          title={ui.edit}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Details / Comments / Attachments Modal */}
      <Modal
        isOpen={!!selectedTask}
        onClose={() => setSelectedTaskId(null)}
        title={selectedTask ? (isAr ? selectedTask.titleAr : selectedTask.titleEn) : ''}
        subtitle={
          selectedTask
            ? `${selectedTask.id} · ${getProjectName(selectedTask.projectId)}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
        footer={
          selectedTask && (
            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={() => {
                  setEditingTask(selectedTask);
                  setSelectedTaskId(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isAr ? 'تعديل المهمة' : 'Edit Task'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedTaskId(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
              >
                {ui.close}
              </button>
            </div>
          )
        }
      >
        {selectedTask && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <TaskStatusBadge status={selectedTask.effectiveStatus} lang={language} />
              <PriorityBadge priority={selectedTask.priority} lang={language} />
              <span className="text-xs text-slate-500 tabular-nums">
                {isAr ? 'التسليم:' : 'Due:'} {selectedTask.dueDate}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isAr ? selectedTask.descriptionAr : selectedTask.descriptionEn}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  {isAr ? 'تغيير الحالة' : 'Change Status'}
                </label>
                <select
                  value={selectedTask.status}
                  onChange={(e) => {
                    updateTask(selectedTask.id, { status: e.target.value as TaskStatus });
                    showToast(isAr ? 'تم تحديث الحالة' : 'Status updated');
                  }}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {tLabel(TASK_STATUS_LABELS[st], language)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  {isAr
                    ? `نسبة الإنجاز (${selectedTask.completionPercentage}%)`
                    : `Completion (${selectedTask.completionPercentage}%)`}
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={selectedTask.completionPercentage}
                  onChange={(e) =>
                    updateTask(selectedTask.id, {
                      completionPercentage: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#1D4E89]"
                />
              </div>
            </div>

            {/* Attachments */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{isAr ? 'المرفقات' : 'Attachments'}</span>
                </span>
                <label className="text-xs font-medium text-[#1D4E89] dark:text-blue-400 cursor-pointer hover:underline">
                  + {isAr ? 'إرفاق ملف' : 'Attach file'}
                  <input
                    type="file"
                    onChange={(e) => handleAttachFile(selectedTask.id, e)}
                    className="hidden"
                  />
                </label>
              </div>
              {selectedTask.attachments.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  {isAr ? 'لا توجد مرفقات' : 'No attachments'}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {selectedTask.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded bg-slate-50 dark:bg-slate-800"
                    >
                      <span className="font-medium truncate">{att.name}</span>
                      <span className="text-[11px] text-slate-400 tabular-nums">{att.size}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comments */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isAr ? 'التعليقات والملاحظات' : 'Comments & Notes'}</span>
              </span>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {selectedTask.comments.length === 0 ? (
                  <p className="text-[11px] text-slate-400">
                    {isAr ? 'لا توجد تعليقات بعد' : 'No comments yet'}
                  </p>
                ) : (
                  selectedTask.comments.map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span className="font-semibold">{getEmployeeName(c.authorId)}</span>
                        <span className="tabular-nums">{c.createdAt}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-200">{c.text}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={isAr ? 'أضف تعليقاً أو توجيهاً...' : 'Add a comment...'}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!commentInput.trim()) return;
                    addTaskComment(selectedTask.id, commentInput);
                    setCommentInput('');
                  }}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1D4E89] text-white"
                >
                  {isAr ? 'إرسال' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <TaskFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingTask={editingTask}
      />
    </div>
  );
};
