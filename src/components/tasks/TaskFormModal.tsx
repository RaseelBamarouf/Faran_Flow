import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PriorityLevel, ProjectTask, TaskStatus } from '../../types';
import { PRIORITY_LABELS, TASK_STATUS_LABELS, tLabel } from '../../i18n/translations';
import { TODAY_ISO } from '../../data/mockData';
import { Modal } from '../shared/Modal';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTask?: ProjectTask | null;
  defaultProjectId?: string;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  onClose,
  editingTask,
  defaultProjectId,
}) => {
  const { language, projects, employees, addTask, updateTask, showToast } = useApp();
  const isAr = language === 'ar';

  const [titleAr, setTitleAr] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [supportingIds, setSupportingIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(TODAY_ISO);
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [status, setStatus] = useState<TaskStatus>('assigned');
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [notesAr, setNotesAr] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingTask) {
      setTitleAr(editingTask.titleAr);
      setDescriptionAr(editingTask.descriptionAr);
      setProjectId(editingTask.projectId);
      setAssignedToId(editingTask.assignedToId);
      setSupportingIds(editingTask.supportingEmployeeIds);
      setStartDate(editingTask.startDate);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setCompletionPercentage(editingTask.completionPercentage);
      setNotesAr(editingTask.notesAr);
    } else {
      setTitleAr('');
      setDescriptionAr('');
      setProjectId(defaultProjectId || projects[0]?.id || '');
      setAssignedToId(employees[3]?.id || employees[0]?.id || '');
      setSupportingIds([]);
      setStartDate(TODAY_ISO);
      setDueDate('2026-12-20');
      setPriority('medium');
      setStatus('assigned');
      setCompletionPercentage(0);
      setNotesAr('');
    }
  }, [isOpen, editingTask, defaultProjectId, projects, employees]);

  const handleSave = () => {
    if (!titleAr.trim()) {
      setError(isAr ? 'عنوان المهمة مطلوب' : 'Task title is required');
      return;
    }
    if (!projectId) {
      setError(isAr ? 'يرجى اختيار المشروع المرتبط' : 'Related project is required');
      return;
    }
    if (dueDate < startDate) {
      setError(isAr ? 'تاريخ التسليم يجب أن يكون بعد تاريخ البداية' : 'Due date must be after start date');
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, {
        titleAr: titleAr.trim(),
        titleEn: titleAr.trim(),
        descriptionAr: descriptionAr.trim(),
        descriptionEn: descriptionAr.trim(),
        projectId,
        assignedToId,
        supportingEmployeeIds: supportingIds,
        startDate,
        dueDate,
        priority,
        status,
        completionPercentage: status === 'completed' ? 100 : completionPercentage,
        notesAr,
        notesEn: notesAr,
      });
      showToast(isAr ? 'تم تحديث المهمة بنجاح' : 'Task updated');
    } else {
      addTask({
        titleAr: titleAr.trim(),
        titleEn: titleAr.trim(),
        descriptionAr: descriptionAr.trim(),
        descriptionEn: descriptionAr.trim(),
        projectId,
        assignedToId,
        supportingEmployeeIds: supportingIds,
        assignedDate: TODAY_ISO,
        startDate,
        dueDate,
        priority,
        status,
        completionPercentage: status === 'completed' ? 100 : completionPercentage,
        notesAr,
        notesEn: notesAr,
      });
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingTask
          ? isAr
            ? `تعديل المهمة (${editingTask.id})`
            : `Edit Task (${editingTask.id})`
          : isAr
            ? 'إنشاء مهمة وتكليف جديد'
            : 'Create New Task'
      }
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
            onClick={handleSave}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D]"
          >
            {editingTask ? (isAr ? 'حفظ التعديلات' : 'Save Changes') : isAr ? 'إنشاء المهمة' : 'Create Task'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {isAr ? 'عنوان المهمة' : 'Task Title'} <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'المشروع المرتبط' : 'Related Project'} <span className="text-red-600">*</span>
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

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'الموظف المكلف' : 'Assigned Employee'}
            </label>
            <select
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {isAr ? e.fullNameAr : e.fullNameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'تاريخ البداية' : 'Start Date'}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'تاريخ التسليم المطلوب' : 'Due Date'}
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'الأولوية' : 'Priority'}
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
              {isAr ? 'حالة المهمة' : 'Status'}
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map((k) => (
                <option key={k} value={k}>
                  {tLabel(TASK_STATUS_LABELS[k], language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {isAr ? `نسبة الإنجاز (${completionPercentage}%)` : `Completion (${completionPercentage}%)`}
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={completionPercentage}
            onChange={(e) => setCompletionPercentage(Number(e.target.value))}
            className="w-full accent-[#1D4E89]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {isAr ? 'الوصف والملاحظات' : 'Description & Notes'}
          </label>
          <textarea
            rows={3}
            value={descriptionAr}
            onChange={(e) => setDescriptionAr(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </Modal>
  );
};
