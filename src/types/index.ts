export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';

export type NavPage =
  | 'dashboard'
  | 'projects'
  | 'project-details'
  | 'tasks'
  | 'timeline'
  | 'documents'
  | 'employees'
  | 'clients'
  | 'reports'
  | 'notifications'
  | 'settings';

export type ProjectStatus =
  | 'draft'
  | 'awaiting_approval'
  | 'not_started'
  | 'in_progress'
  | 'on_hold'
  | 'delayed'
  | 'completed'
  | 'closed'
  | 'cancelled';

export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus =
  | 'new'
  | 'assigned'
  | 'in_progress'
  | 'awaiting_review'
  | 'needs_revision'
  | 'completed'
  | 'overdue'
  | 'cancelled';

export type DocumentStatus =
  | 'draft'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'needs_revision'
  | 'archived';

export type FileFormat = 'PDF' | 'DOCX' | 'XLSX' | 'JPG' | 'PNG' | 'DWG';

export type ArchiveSection = 'company' | 'project';

export type CompanyArchiveCategory =
  | 'contracts'
  | 'official_letters'
  | 'policies'
  | 'approved_templates'
  | 'administrative';

export interface ProjectPhase {
  id: string;
  order: number;
  nameAr: string;
  nameEn: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  progress: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'delayed';
  milestone?: string;
  milestoneEn?: string;
}

export interface ProjectReportUpdate {
  id: string;
  projectId: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  authorId: string;
  date: string;
  progressAtTime: number;
  type: 'weekly' | 'monthly' | 'technical' | 'milestone';
}

export interface ProjectAttachmentMeta {
  id: string;
  category: 'contract' | 'technical_proposal' | 'scope_of_work' | 'drawings' | 'schedule' | 'other';
  fileName: string;
  fileSize: string;
  fileType: FileFormat;
  uploadedAt: string;
}

export interface Project {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  projectTypeAr: string;
  projectTypeEn: string;
  categoryAr: string;
  categoryEn: string;
  clientId: string;
  cityAr: string;
  cityEn: string;
  locationAr: string;
  locationEn: string;
  contractNumber: string;
  contractDate: string;
  contractStartDate: string;
  contractEndDate: string;
  contractDuration: string;
  managerId: string;
  leadEngineerId: string;
  assignedEmployeeIds: string[];
  teamSummaryAr: string;
  teamSummaryEn: string;
  plannedStartDate: string;
  actualStartDate?: string;
  plannedDeliveryDate: string;
  actualDeliveryDate?: string;
  priority: PriorityLevel;
  plannedProgress: number;
  actualProgress: number;
  status: ProjectStatus;
  lastUpdated: string;
  phases: ProjectPhase[];
  attachments: ProjectAttachmentMeta[];
  reports: ProjectReportUpdate[];
  isDemoData: boolean;
}

export interface TaskComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface TaskAttachment {
  id: string;
  name: string;
  size: string;
  format: FileFormat;
  uploadedAt: string;
}

export interface ProjectTask {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  projectId: string;
  assignedToId: string;
  supportingEmployeeIds: string[];
  assignedDate: string;
  startDate: string;
  dueDate: string;
  priority: PriorityLevel;
  status: TaskStatus;
  completionPercentage: number;
  notesAr: string;
  notesEn: string;
  comments: TaskComment[];
  attachments: TaskAttachment[];
}

export interface DocumentVersion {
  version: string;
  uploadedById: string;
  uploadedAt: string;
  notesAr: string;
  notesEn: string;
}

export interface DocumentFolder {
  id: string;
  section: ArchiveSection;
  projectId?: string;
  companyCategory?: CompanyArchiveCategory;
  parentFolderId?: string;
  nameAr: string;
  nameEn: string;
  createdAt: string;
}

export interface DocumentItem {
  id: string;
  nameAr: string;
  nameEn: string;
  fileName: string;
  section: ArchiveSection;
  folderId: string;
  projectId?: string;
  companyCategory?: CompanyArchiveCategory;
  documentTypeAr: string;
  documentTypeEn: string;
  fileFormat: FileFormat;
  fileSize: string;
  uploadedAt: string;
  uploadedById: string;
  version: string;
  status: DocumentStatus;
  reviewerId?: string;
  reviewComment?: string;
  reviewedAt?: string;
  descriptionAr: string;
  descriptionEn: string;
  previewDataUrl?: string;
  versions: DocumentVersion[];
}

export interface Employee {
  id: string;
  fullNameAr: string;
  fullNameEn: string;
  jobTitleAr: string;
  jobTitleEn: string;
  departmentAr: string;
  departmentEn: string;
  specializationAr: string;
  specializationEn: string;
  email: string;
  phone: string;
  role: 'executive' | 'project_manager' | 'engineer' | 'document_controller';
  isDemoData: boolean;
}

export interface Client {
  id: string;
  organizationNameAr: string;
  organizationNameEn: string;
  organizationTypeAr: string;
  organizationTypeEn: string;
  contactPersonAr: string;
  contactPersonEn: string;
  email: string;
  phone: string;
  cityAr: string;
  cityEn: string;
  notesAr: string;
  notesEn: string;
  isDemoData: boolean;
}

export interface ActivityRecord {
  id: string;
  type:
    | 'project_created'
    | 'progress_updated'
    | 'document_uploaded'
    | 'document_approved'
    | 'document_rejected'
    | 'task_assigned'
    | 'task_updated'
    | 'status_changed';
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  actorId: string;
  projectId?: string;
  taskId?: string;
  documentId?: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  category: 'project' | 'task' | 'deadline' | 'document';
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  timestamp: string;
  isRead: boolean;
  targetPage: NavPage;
  targetId?: string;
}

export interface AppSettings {
  companyNameAr: string;
  companyNameEn: string;
  companyWebsite: string;
  companyAddressAr: string;
  companyAddressEn: string;
  companyPhone: string;
  currentEmployeeId: string;
  simulatedRole: 'executive' | 'project_manager' | 'engineer' | 'document_controller';
  notifyNewProjects: boolean;
  notifyTaskAssignments: boolean;
  notifyUpcomingDeadlines: boolean;
  notifyDocumentApprovals: boolean;
  autoFlagOverdue: boolean;
  deadlineWarningDays: number;
  defaultProjectView: 'table' | 'cards' | 'kanban';
  customDocumentCategoriesAr: string[];
}

export interface RouteFilterState {
  status?: string;
  priority?: string;
  overdueOnly?: boolean;
  tab?: string;
  projectId?: string;
  documentId?: string;
  taskId?: string;
  employeeId?: string;
}

export interface RouteState {
  page: NavPage;
  projectId?: string;
  filter?: RouteFilterState;
}
