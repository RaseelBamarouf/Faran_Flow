import React from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  FileEdit,
  FolderCheck,
  Hourglass,
  PauseCircle,
  PlayCircle,
  XCircle,
} from 'lucide-react';
import { DocumentStatus, Language, PriorityLevel, ProjectStatus, TaskStatus } from '../../types';
import {
  DOCUMENT_STATUS_LABELS,
  PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
  TASK_STATUS_LABELS,
  tLabel,
} from '../../i18n/translations';

const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  awaiting_approval:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  not_started:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  in_progress:
    'bg-blue-50 text-[#1D4E89] border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
  on_hold:
    'bg-stone-100 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
  delayed:
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
  completed:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  closed:
    'bg-[#0B1F3A]/8 text-[#0B1F3A] border-[#0B1F3A]/20 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  cancelled:
    'bg-neutral-100 text-neutral-500 border-neutral-200 line-through dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700',
};

function getProjectIcon(status: ProjectStatus) {
  switch (status) {
    case 'draft':
      return <FileEdit className="w-3.5 h-3.5 shrink-0" />;
    case 'awaiting_approval':
      return <Hourglass className="w-3.5 h-3.5 shrink-0" />;
    case 'not_started':
      return <Clock className="w-3.5 h-3.5 shrink-0" />;
    case 'in_progress':
      return <PlayCircle className="w-3.5 h-3.5 shrink-0" />;
    case 'on_hold':
      return <PauseCircle className="w-3.5 h-3.5 shrink-0" />;
    case 'delayed':
      return <AlertTriangle className="w-3.5 h-3.5 shrink-0" />;
    case 'completed':
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
    case 'closed':
      return <FolderCheck className="w-3.5 h-3.5 shrink-0" />;
    case 'cancelled':
      return <XCircle className="w-3.5 h-3.5 shrink-0" />;
  }
}

export const ProjectStatusBadge: React.FC<{ status: ProjectStatus; lang: Language }> = ({
  status,
  lang,
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${PROJECT_STATUS_STYLES[status]}`}
  >
    {getProjectIcon(status)}
    <span>{tLabel(PROJECT_STATUS_LABELS[status], lang)}</span>
  </span>
);

const TASK_STATUS_STYLES: Record<TaskStatus, string> = {
  new: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  assigned:
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60',
  in_progress:
    'bg-blue-50 text-[#1D4E89] border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
  awaiting_review:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  needs_revision:
    'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60',
  completed:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  overdue:
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
  cancelled:
    'bg-neutral-100 text-neutral-500 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700',
};

export const TaskStatusBadge: React.FC<{ status: TaskStatus; lang: Language }> = ({
  status,
  lang,
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${TASK_STATUS_STYLES[status]}`}
  >
    {status === 'completed' ? (
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
    ) : status === 'overdue' ? (
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
    ) : status === 'awaiting_review' || status === 'needs_revision' ? (
      <Hourglass className="w-3.5 h-3.5 shrink-0" />
    ) : status === 'cancelled' ? (
      <XCircle className="w-3.5 h-3.5 shrink-0" />
    ) : (
      <Clock className="w-3.5 h-3.5 shrink-0" />
    )}
    <span>{tLabel(TASK_STATUS_LABELS[status], lang)}</span>
  </span>
);

const DOC_STATUS_STYLES: Record<DocumentStatus, string> = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  under_review:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  approved:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  rejected:
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
  needs_revision:
    'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60',
  archived:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

export const DocumentStatusBadge: React.FC<{ status: DocumentStatus; lang: Language }> = ({
  status,
  lang,
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${DOC_STATUS_STYLES[status]}`}
  >
    {status === 'approved' ? (
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
    ) : status === 'rejected' ? (
      <XCircle className="w-3.5 h-3.5 shrink-0" />
    ) : status === 'archived' ? (
      <Archive className="w-3.5 h-3.5 shrink-0" />
    ) : status === 'under_review' || status === 'needs_revision' ? (
      <Hourglass className="w-3.5 h-3.5 shrink-0" />
    ) : (
      <FileEdit className="w-3.5 h-3.5 shrink-0" />
    )}
    <span>{tLabel(DOCUMENT_STATUS_LABELS[status], lang)}</span>
  </span>
);

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  low: 'text-slate-600 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  medium:
    'text-[#1D4E89] bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
  high: 'text-[#8C6526] bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  urgent:
    'text-red-700 bg-red-50 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
};

export const PriorityBadge: React.FC<{ priority: PriorityLevel; lang: Language }> = ({
  priority,
  lang,
}) => (
  <span
    className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded border whitespace-nowrap shrink-0 ${PRIORITY_STYLES[priority]}`}
  >
    <span>{tLabel(PRIORITY_LABELS[priority], lang)}</span>
  </span>
);
