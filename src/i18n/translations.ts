import {
  CompanyArchiveCategory,
  DocumentStatus,
  Language,
  NavPage,
  PriorityLevel,
  ProjectStatus,
  TaskStatus,
} from '../types';

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, { ar: string; en: string }> = {
  draft: { ar: 'مسودة', en: 'Draft' },
  awaiting_approval: { ar: 'بانتظار الموافقة', en: 'Awaiting Approval' },
  not_started: { ar: 'لم يبدأ', en: 'Not Started' },
  in_progress: { ar: 'قيد التنفيذ', en: 'In Progress' },
  on_hold: { ar: 'معلق', en: 'On Hold' },
  delayed: { ar: 'متأخر', en: 'Delayed' },
  completed: { ar: 'مكتمل', en: 'Completed' },
  closed: { ar: 'مغلق', en: 'Closed' },
  cancelled: { ar: 'ملغي', en: 'Cancelled' },
};

export const TASK_STATUS_LABELS: Record<TaskStatus, { ar: string; en: string }> = {
  new: { ar: 'جديدة', en: 'New' },
  assigned: { ar: 'مسندة', en: 'Assigned' },
  in_progress: { ar: 'قيد التنفيذ', en: 'In Progress' },
  awaiting_review: { ar: 'بانتظار المراجعة', en: 'Awaiting Review' },
  needs_revision: { ar: 'تحتاج إلى تعديل', en: 'Needs Revision' },
  completed: { ar: 'مكتملة', en: 'Completed' },
  overdue: { ar: 'متأخرة', en: 'Overdue' },
  cancelled: { ar: 'ملغاة', en: 'Cancelled' },
};

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, { ar: string; en: string }> = {
  draft: { ar: 'مسودة', en: 'Draft' },
  under_review: { ar: 'قيد المراجعة', en: 'Under Review' },
  approved: { ar: 'معتمد', en: 'Approved' },
  rejected: { ar: 'مرفوض', en: 'Rejected' },
  needs_revision: { ar: 'يحتاج إلى تعديل', en: 'Needs Revision' },
  archived: { ar: 'مؤرشف', en: 'Archived' },
};

export const PRIORITY_LABELS: Record<PriorityLevel, { ar: string; en: string }> = {
  low: { ar: 'منخفضة', en: 'Low' },
  medium: { ar: 'متوسطة', en: 'Medium' },
  high: { ar: 'عالية', en: 'High' },
  urgent: { ar: 'عاجلة', en: 'Urgent' },
};

export const COMPANY_CATEGORY_LABELS: Record<CompanyArchiveCategory, { ar: string; en: string }> = {
  contracts: { ar: 'العقود والاتفاقيات', en: 'Contracts & Agreements' },
  official_letters: { ar: 'الخطابات الرسمية', en: 'Official Letters' },
  policies: { ar: 'السياسات والإجراءات', en: 'Policies & Procedures' },
  approved_templates: { ar: 'النماذج المعتمدة', en: 'Approved Templates' },
  administrative: { ar: 'المستندات الإدارية', en: 'Administrative Documents' },
};

export const NAV_LABELS: Record<NavPage, { ar: string; en: string }> = {
  dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
  projects: { ar: 'المشاريع', en: 'Projects' },
  'project-details': { ar: 'تفاصيل المشروع', en: 'Project Details' },
  tasks: { ar: 'المهام والتكليفات', en: 'Tasks & Assignments' },
  timeline: { ar: 'الجدول الزمني', en: 'Timeline' },
  documents: { ar: 'إدارة المستندات', en: 'Document Archive' },
  employees: { ar: 'الموظفون', en: 'Employees' },
  clients: { ar: 'العملاء والجهات', en: 'Clients & Stakeholders' },
  reports: { ar: 'التقارير والتحليلات', en: 'Reports & Analytics' },
  notifications: { ar: 'الإشعارات', en: 'Notifications' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
};

export const STANDARD_PROJECT_FOLDERS = [
  { key: '01', ar: '01 - العقود والاتفاقيات', en: '01 - Contracts & Agreements' },
  { key: '02', ar: '02 - المستندات الفنية', en: '02 - Technical Documents' },
  { key: '03', ar: '03 - المخططات والرسومات', en: '03 - Drawings & Blueprints' },
  { key: '04', ar: '04 - التقارير', en: '04 - Reports' },
  { key: '05', ar: '05 - الاعتمادات والموافقات', en: '05 - Approvals & Sign-offs' },
  { key: '06', ar: '06 - المستندات المالية', en: '06 - Financial Documents' },
  { key: '07', ar: '07 - مستندات التسليم', en: '07 - Handover Documents' },
  { key: '08', ar: '08 - الأرشيف', en: '08 - Archive' },
];

export const STANDARD_LIFECYCLE_PHASES = [
  { order: 1, ar: 'استلام المشروع', en: 'Project Intake' },
  { order: 2, ar: 'دراسة المتطلبات ونطاق العمل', en: 'Requirements & Scope Study' },
  { order: 3, ar: 'التخطيط', en: 'Planning' },
  { order: 4, ar: 'إعداد الدراسات والتصاميم', en: 'Studies & Engineering Design' },
  { order: 5, ar: 'المراجعة الفنية', en: 'Technical Review' },
  { order: 6, ar: 'تقديم المخرجات', en: 'Deliverables Submission' },
  { order: 7, ar: 'مراجعة واعتماد المخرجات', en: 'Deliverables Review & Approval' },
  { order: 8, ar: 'التنفيذ أو الإشراف عند الحاجة', en: 'Execution / Supervision' },
  { order: 9, ar: 'التسليم النهائي', en: 'Final Handover' },
  { order: 10, ar: 'إغلاق المشروع', en: 'Project Closure' },
];

export const UI_STRINGS = {
  ar: {
    brandTitle: 'جبال فاران',
    brandSubtitle: 'نظام إدارة المشاريع',
    brandEng: 'JIBAL FARAN PMS',
    demoBanner: 'بيانات تجريبية للعرض — نموذج واجهة أمامية تفاعلي (المرحلة الأولى بدون قاعدة بيانات خلفية)',
    globalSearchPlaceholder: 'بحث في المشاريع، المهام، المستندات، الموظفين...',
    quickActions: 'إجراء سريع',
    newProject: 'مشروع جديد',
    newTask: 'مهمة جديدة',
    uploadDocument: 'رفع مستند',
    notifications: 'الإشعارات',
    markAllRead: 'تحديد الكل كمقروء',
    viewAllNotifications: 'عرض كل الإشعارات',
    noNotifications: 'لا توجد إشعارات حالياً',
    collapseSidebar: 'طي القائمة',
    expandSidebar: 'توسيع القائمة',
    searchNoResults: 'لا توجد نتائج مطابقة لبحثك',
    clearFilters: 'مسح الفلاتر',
    exportExcel: 'تصدير Excel',
    exportPdf: 'تصدير PDF',
    save: 'حفظ',
    cancel: 'إلغاء',
    edit: 'تعديل',
    close: 'إغلاق',
    all: 'الكل',
    status: 'الحالة',
    priority: 'الأولوية',
    progress: 'نسبة الإنجاز',
    actions: 'الإجراءات',
    details: 'التفاصيل',
    prototypeStorageNote:
      'تنبيه النموذج الأولي: تتم محاكاة رفع المستندات والاعتمادات وحفظ التعديلات مؤقتاً في حالة الواجهة الأمامية (localStorage). سيتم ربط التخزين السحابي الآمن وقاعدة البيانات في المرحلة القادمة.',
  },
  en: {
    brandTitle: 'JIBAL FARAN',
    brandSubtitle: 'Project Management System',
    brandEng: 'JIBAL FARAN PMS',
    demoBanner: 'Demonstration Prototype Data — Interactive Frontend Phase (No Backend Database Connected)',
    globalSearchPlaceholder: 'Search projects, tasks, documents, staff...',
    quickActions: 'Quick Action',
    newProject: 'New Project',
    newTask: 'New Task',
    uploadDocument: 'Upload Document',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    viewAllNotifications: 'View all notifications',
    noNotifications: 'No notifications yet',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    searchNoResults: 'No matching results found',
    clearFilters: 'Clear filters',
    exportExcel: 'Export Excel',
    exportPdf: 'Export PDF',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    close: 'Close',
    all: 'All',
    status: 'Status',
    priority: 'Priority',
    progress: 'Progress',
    actions: 'Actions',
    details: 'Details',
    prototypeStorageNote:
      'Prototype Notice: Document uploads, approvals, and edits are simulated in frontend state (localStorage). Secure document storage and PostgreSQL persistence will be integrated in the backend phase.',
  },
} satisfies Record<Language, Record<string, string>>;

export function tLabel(obj: { ar: string; en: string }, lang: Language): string {
  return lang === 'ar' ? obj.ar : obj.en;
}
