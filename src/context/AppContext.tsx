import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityRecord,
  AppNotification,
  AppSettings,
  Client,
  DocumentFolder,
  DocumentItem,
  DocumentStatus,
  Employee,
  Language,
  NavPage,
  Project,
  ProjectPhase,
  ProjectReportUpdate,
  ProjectStatus,
  ProjectTask,
  RouteFilterState,
  RouteState,
  TaskStatus,
  ThemeMode,
} from '../types';
import {
  buildPhasesForProject,
  generateInitialFolders,
  INITIAL_ACTIVITIES,
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_EMPLOYEES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  INITIAL_TASKS,
  TODAY_ISO,
} from '../data/mockData';
import { STANDARD_PROJECT_FOLDERS } from '../i18n/translations';

const STORAGE_KEY = 'jibal_faran_pms_v1';

interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  text: string;
}

interface PersistedState {
  language: Language;
  theme: ThemeMode;
  projects: Project[];
  tasks: ProjectTask[];
  folders: DocumentFolder[];
  documents: DocumentItem[];
  employees: Employee[];
  clients: Client[];
  activities: ActivityRecord[];
  notifications: AppNotification[];
  settings: AppSettings;
}

function getInitialPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        return {
          language: parsed.language || 'ar',
          theme: parsed.theme || 'light',
          projects: parsed.projects,
          tasks: parsed.tasks || INITIAL_TASKS,
          folders: parsed.folders || generateInitialFolders(parsed.projects),
          documents: parsed.documents || INITIAL_DOCUMENTS,
          employees: parsed.employees || INITIAL_EMPLOYEES,
          clients: parsed.clients || INITIAL_CLIENTS,
          activities: parsed.activities || INITIAL_ACTIVITIES,
          notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
          settings: { ...INITIAL_SETTINGS, ...(parsed.settings || {}) },
        };
      }
    }
  } catch {
    // Fallback to initial demo state
  }
  return {
    language: 'ar',
    theme: 'light',
    projects: INITIAL_PROJECTS,
    tasks: INITIAL_TASKS,
    folders: generateInitialFolders(INITIAL_PROJECTS),
    documents: INITIAL_DOCUMENTS,
    employees: INITIAL_EMPLOYEES,
    clients: INITIAL_CLIENTS,
    activities: INITIAL_ACTIVITIES,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
  };
}

export function isProjectAutoOverdue(project: Project, autoFlag = true): boolean {
  if (!autoFlag) return project.status === 'delayed';
  if (['completed', 'closed', 'cancelled', 'draft', 'on_hold'].includes(project.status)) {
    return false;
  }
  if (project.status === 'delayed') return true;
  return project.plannedDeliveryDate < TODAY_ISO && project.actualProgress < 100;
}

export function getEffectiveProjectStatus(project: Project, autoFlag = true): ProjectStatus {
  if (isProjectAutoOverdue(project, autoFlag)) {
    return 'delayed';
  }
  return project.status;
}

export function isTaskAutoOverdue(task: ProjectTask): boolean {
  if (['completed', 'cancelled'].includes(task.status)) return false;
  if (task.status === 'overdue') return true;
  return task.dueDate < TODAY_ISO && task.completionPercentage < 100;
}

export function getEffectiveTaskStatus(task: ProjectTask): TaskStatus {
  return isTaskAutoOverdue(task) ? 'overdue' : task.status;
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  route: RouteState;
  navigate: (page: NavPage, options?: { projectId?: string; filter?: RouteFilterState }) => void;
  projects: Project[];
  tasks: ProjectTask[];
  folders: DocumentFolder[];
  documents: DocumentItem[];
  employees: Employee[];
  clients: Client[];
  activities: ActivityRecord[];
  notifications: AppNotification[];
  settings: AppSettings;
  currentUser: Employee;
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;
  // Project operations
  generateNextProjectId: () => string;
  addProject: (project: Project) => void;
  updateProject: (
    projectId: string,
    updates: Partial<Project>
  ) => { ok: boolean; errorAr?: string; errorEn?: string };
  updateProjectPhases: (projectId: string, phases: ProjectPhase[]) => void;
  addProjectReport: (projectId: string, report: Omit<ProjectReportUpdate, 'id' | 'projectId'>) => void;
  // Task operations
  addTask: (task: Omit<ProjectTask, 'id' | 'comments' | 'attachments'>) => void;
  updateTask: (taskId: string, updates: Partial<ProjectTask>) => void;
  addTaskComment: (taskId: string, text: string) => void;
  // Document operations
  addFolder: (folder: Omit<DocumentFolder, 'id' | 'createdAt'>) => void;
  addDocument: (doc: Omit<DocumentItem, 'id' | 'uploadedAt' | 'versions'>) => void;
  renameDocument: (docId: string, newNameAr: string, newNameEn?: string) => void;
  updateDocumentMeta: (docId: string, updates: Partial<DocumentItem>) => void;
  reviewDocument: (docId: string, status: DocumentStatus, comment: string) => void;
  // Employee & Client operations
  addEmployee: (emp: Omit<Employee, 'id' | 'isDemoData'>) => void;
  updateEmployee: (empId: string, updates: Partial<Employee>) => void;
  addClient: (client: Omit<Client, 'id' | 'isDemoData'>) => void;
  updateClient: (clientId: string, updates: Partial<Client>) => void;
  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => getInitialPersistedState());
  const [route, setRoute] = useState<RouteState>({ page: 'dashboard' });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on large local file previews
    }
  }, [state]);

  // Sync <html> lang, dir, and dark class
  useEffect(() => {
    const html = document.documentElement;
    html.lang = state.language;
    html.dir = state.language === 'ar' ? 'rtl' : 'ltr';
    if (state.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [state.language, state.theme]);

  const showToast = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const navigate = (page: NavPage, options?: { projectId?: string; filter?: RouteFilterState }) => {
    setRoute({
      page,
      projectId: options?.projectId,
      filter: options?.filter,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setLanguage = (language: Language) => setState((prev) => ({ ...prev, language }));
  const toggleLanguage = () =>
    setState((prev) => ({ ...prev, language: prev.language === 'ar' ? 'en' : 'ar' }));
  const setTheme = (theme: ThemeMode) => setState((prev) => ({ ...prev, theme }));

  const currentUser = useMemo(() => {
    return (
      state.employees.find((e) => e.id === state.settings.currentEmployeeId) || state.employees[0]
    );
  }, [state.employees, state.settings.currentEmployeeId]);

  const generateNextProjectId = (): string => {
    const nums = state.projects
      .map((p) => {
        const parts = p.id.split('-');
        return parseInt(parts[parts.length - 1] || '0', 10);
      })
      .filter((n) => !Number.isNaN(n));
    const nextNum = (nums.length ? Math.max(...nums) : 0) + 1;
    return `JF-2026-${String(nextNum).padStart(3, '0')}`;
  };

  const addProject = (project: Project) => {
    const newFolders: DocumentFolder[] = STANDARD_PROJECT_FOLDERS.map((sf) => ({
      id: `FLD-${project.id}-${sf.key}`,
      section: 'project',
      projectId: project.id,
      nameAr: sf.ar,
      nameEn: sf.en,
      createdAt: TODAY_ISO,
    }));

    const phases =
      project.phases && project.phases.length > 0
        ? project.phases
        : buildPhasesForProject(
            project.id,
            project.plannedStartDate,
            project.plannedDeliveryDate,
            project.actualProgress,
            project.status === 'delayed'
          );

    const activity: ActivityRecord = {
      id: `ACT-${Date.now()}`,
      type: 'project_created',
      titleAr: 'تم إنشاء مشروع جديد',
      titleEn: 'New Project Created',
      descriptionAr: `تم إنشاء ${project.nameAr} (${project.id}) بحالة "${project.status === 'draft' ? 'مسودة' : 'نشط'}".`,
      descriptionEn: `Created ${project.nameEn} (${project.id}).`,
      actorId: state.settings.currentEmployeeId,
      projectId: project.id,
      timestamp: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
    };

    const notification: AppNotification = {
      id: `NOT-${Date.now()}`,
      category: 'project',
      titleAr: 'مشروع جديد مسجل',
      titleEn: 'New Project Registered',
      messageAr: `تمت إضافة ${project.nameAr} إلى محفظة المشاريع.`,
      messageEn: `${project.nameEn} was added to the portfolio.`,
      timestamp: TODAY_ISO,
      isRead: false,
      targetPage: 'project-details',
      targetId: project.id,
    };

    setState((prev) => ({
      ...prev,
      projects: [{ ...project, phases }, ...prev.projects],
      folders: [...prev.folders, ...newFolders],
      activities: [activity, ...prev.activities],
      notifications: prev.settings.notifyNewProjects
        ? [notification, ...prev.notifications]
        : prev.notifications,
    }));

    showToast(
      state.language === 'ar'
        ? `تم حفظ المشروع "${project.nameAr}" بنجاح`
        : `Project "${project.nameEn}" saved successfully`
    );
  };

  const updateProject = (
    projectId: string,
    updates: Partial<Project>
  ): { ok: boolean; errorAr?: string; errorEn?: string } => {
    const existing = state.projects.find((p) => p.id === projectId);
    if (!existing) {
      return { ok: false, errorAr: 'المشروع غير موجود', errorEn: 'Project not found' };
    }

    const nextProgress = updates.actualProgress ?? existing.actualProgress;
    const nextStatus = updates.status ?? existing.status;

    // Enforce completion conditions: cannot mark Completed or Closed unless progress === 100 and no uncompleted active tasks
    if (nextStatus === 'completed' || nextStatus === 'closed') {
      const openTasks = state.tasks.filter(
        (t) => t.projectId === projectId && t.status !== 'completed' && t.status !== 'cancelled'
      );
      if (nextProgress < 100) {
        return {
          ok: false,
          errorAr: 'لا يمكن تصنيف المشروع كمكتمل أو مغلق قبل وصول نسبة الإنجاز الفعلي إلى 100%.',
          errorEn: 'Cannot mark project as Completed or Closed until actual progress reaches 100%.',
        };
      }
      if (openTasks.length > 0) {
        return {
          ok: false,
          errorAr: `توجد ${openTasks.length} مهام مفتوحة مرتبطة بالمشروع. يرجى إكمالها أو إلغاؤها أولاً.`,
          errorEn: `There are ${openTasks.length} open tasks remaining. Complete or cancel them first.`,
        };
      }
    }

    const activity: ActivityRecord | null =
      updates.actualProgress !== undefined && updates.actualProgress !== existing.actualProgress
        ? {
            id: `ACT-${Date.now()}`,
            type: 'progress_updated',
            titleAr: 'تم تحديث نسبة إنجاز مشروع',
            titleEn: 'Project Progress Updated',
            descriptionAr: `تم تحديث نسبة إنجاز ${existing.nameAr} إلى ${nextProgress}%.`,
            descriptionEn: `Updated ${existing.nameEn} progress to ${nextProgress}%.`,
            actorId: state.settings.currentEmployeeId,
            projectId,
            timestamp: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
          }
        : updates.status !== undefined && updates.status !== existing.status
          ? {
              id: `ACT-${Date.now()}`,
              type: 'status_changed',
              titleAr: 'تم تحديث حالة مشروع',
              titleEn: 'Project Status Updated',
              descriptionAr: `تم تغيير حالة ${existing.nameAr}.`,
              descriptionEn: `Status updated for ${existing.nameEn}.`,
              actorId: state.settings.currentEmployeeId,
              projectId,
              timestamp: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
            }
          : null;

    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              ...updates,
              lastUpdated: TODAY_ISO,
            }
          : p
      ),
      activities: activity ? [activity, ...prev.activities] : prev.activities,
    }));

    return { ok: true };
  };

  const updateProjectPhases = (projectId: string, phases: ProjectPhase[]) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, phases, lastUpdated: TODAY_ISO } : p
      ),
    }));
  };

  const addProjectReport = (
    projectId: string,
    report: Omit<ProjectReportUpdate, 'id' | 'projectId'>
  ) => {
    const newReport: ProjectReportUpdate = {
      ...report,
      id: `REP-${Date.now()}`,
      projectId,
    };
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, reports: [newReport, ...p.reports], lastUpdated: TODAY_ISO }
          : p
      ),
    }));
    showToast(state.language === 'ar' ? 'تمت إضافة التقرير المرحلي' : 'Progress report added');
  };

  const addTask = (task: Omit<ProjectTask, 'id' | 'comments' | 'attachments'>) => {
    const nextNum = state.tasks.length + 101;
    const newTask: ProjectTask = {
      ...task,
      id: `TSK-${nextNum}`,
      comments: [],
      attachments: [],
    };
    const assignee = state.employees.find((e) => e.id === task.assignedToId);
    const activity: ActivityRecord = {
      id: `ACT-${Date.now()}`,
      type: 'task_assigned',
      titleAr: 'تم إسناد مهمة لموظف',
      titleEn: 'Task Assigned',
      descriptionAr: `تم إسناد "${task.titleAr}" إلى ${assignee?.fullNameAr || 'الموظف'}.`,
      descriptionEn: `Assigned "${task.titleEn}" to ${assignee?.fullNameEn || 'employee'}.`,
      actorId: state.settings.currentEmployeeId,
      projectId: task.projectId,
      taskId: newTask.id,
      timestamp: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
    };
    const notification: AppNotification = {
      id: `NOT-${Date.now()}`,
      category: 'task',
      titleAr: 'مهمة جديدة مسندة',
      titleEn: 'New Task Assigned',
      messageAr: `تم إسناد مهمة "${task.titleAr}" بتاريخ تسليم ${task.dueDate}.`,
      messageEn: `Task "${task.titleEn}" assigned (due ${task.dueDate}).`,
      timestamp: TODAY_ISO,
      isRead: false,
      targetPage: 'tasks',
      targetId: newTask.id,
    };

    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      activities: [activity, ...prev.activities],
      notifications: prev.settings.notifyTaskAssignments
        ? [notification, ...prev.notifications]
        : prev.notifications,
    }));
    showToast(state.language === 'ar' ? 'تمت إضافة المهمة بنجاح' : 'Task created successfully');
  };

  const updateTask = (taskId: string, updates: Partial<ProjectTask>) => {
    const existing = state.tasks.find((t) => t.id === taskId);
    if (!existing) return;
    const normalizedUpdates = { ...updates };
    if (normalizedUpdates.status === 'completed') {
      normalizedUpdates.completionPercentage = 100;
    }
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...normalizedUpdates } : t)),
    }));
  };

  const addTaskComment = (taskId: string, text: string) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                {
                  id: `CMT-${Date.now()}`,
                  authorId: prev.settings.currentEmployeeId,
                  text: text.trim(),
                  createdAt: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
                },
              ],
            }
          : t
      ),
    }));
  };

  const addFolder = (folder: Omit<DocumentFolder, 'id' | 'createdAt'>) => {
    const newFolder: DocumentFolder = {
      ...folder,
      id: `FLD-${Date.now()}`,
      createdAt: TODAY_ISO,
    };
    setState((prev) => ({
      ...prev,
      folders: [...prev.folders, newFolder],
    }));
    showToast(state.language === 'ar' ? 'تم إنشاء المجلد' : 'Folder created');
  };

  const addDocument = (doc: Omit<DocumentItem, 'id' | 'uploadedAt' | 'versions'>) => {
    const newDoc: DocumentItem = {
      ...doc,
      id: `DOC-${String(state.documents.length + 1).padStart(3, '0')}`,
      uploadedAt: TODAY_ISO,
      versions: [
        {
          version: doc.version || 'v1.0',
          uploadedById: doc.uploadedById,
          uploadedAt: TODAY_ISO,
          notesAr: 'رفع أولي في النموذج الأولي',
          notesEn: 'Initial prototype upload',
        },
      ],
    };

    const activity: ActivityRecord = {
      id: `ACT-${Date.now()}`,
      type: 'document_uploaded',
      titleAr: 'تم رفع مستند جديد',
      titleEn: 'New Document Uploaded',
      descriptionAr: `تم رفع المستند "${doc.nameAr}" (${doc.fileFormat}).`,
      descriptionEn: `Uploaded document "${doc.nameEn}" (${doc.fileFormat}).`,
      actorId: doc.uploadedById,
      projectId: doc.projectId,
      documentId: newDoc.id,
      timestamp: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
    };

    setState((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
      activities: [activity, ...prev.activities],
    }));
    showToast(state.language === 'ar' ? 'تم رفع المستند إلى الأرشيف' : 'Document added to archive');
  };

  const renameDocument = (docId: string, newNameAr: string, newNameEn?: string) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === docId
          ? { ...d, nameAr: newNameAr, nameEn: newNameEn || d.nameEn }
          : d
      ),
    }));
  };

  const updateDocumentMeta = (docId: string, updates: Partial<DocumentItem>) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => (d.id === docId ? { ...d, ...updates } : d)),
    }));
  };

  const reviewDocument = (docId: string, status: DocumentStatus, comment: string) => {
    const existing = state.documents.find((d) => d.id === docId);
    if (!existing) return;

    const activity: ActivityRecord = {
      id: `ACT-${Date.now()}`,
      type: status === 'approved' ? 'document_approved' : 'document_rejected',
      titleAr: status === 'approved' ? 'تم اعتماد مستند' : 'تم تحديث حالة مراجعة مستند',
      titleEn: status === 'approved' ? 'Document Approved' : 'Document Review Updated',
      descriptionAr: `تم تحديث حالة المستند "${existing.nameAr}".`,
      descriptionEn: `Updated review status for "${existing.nameEn}".`,
      actorId: state.settings.currentEmployeeId,
      projectId: existing.projectId,
      documentId: docId,
      timestamp: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
    };

    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === docId
          ? {
              ...d,
              status,
              reviewComment: comment,
              reviewerId: prev.settings.currentEmployeeId,
              reviewedAt: TODAY_ISO,
            }
          : d
      ),
      activities: [activity, ...prev.activities],
    }));
    showToast(state.language === 'ar' ? 'تم تسجيل قرار المراجعة' : 'Review decision saved');
  };

  const addEmployee = (emp: Omit<Employee, 'id' | 'isDemoData'>) => {
    const newEmp: Employee = {
      ...emp,
      id: `EMP-${String(state.employees.length + 1).padStart(3, '0')}`,
      isDemoData: true,
    };
    setState((prev) => ({ ...prev, employees: [...prev.employees, newEmp] }));
    showToast(state.language === 'ar' ? 'تمت إضافة الموظف' : 'Employee added');
  };

  const updateEmployee = (empId: string, updates: Partial<Employee>) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === empId ? { ...e, ...updates } : e)),
    }));
    showToast(state.language === 'ar' ? 'تم تحديث بيانات الموظف' : 'Employee updated');
  };

  const addClient = (client: Omit<Client, 'id' | 'isDemoData'>) => {
    const newCli: Client = {
      ...client,
      id: `CLI-${String(state.clients.length + 1).padStart(3, '0')}`,
      isDemoData: true,
    };
    setState((prev) => ({ ...prev, clients: [...prev.clients, newCli] }));
    showToast(state.language === 'ar' ? 'تمت إضافة العميل / الجهة' : 'Client added');
  };

  const updateClient = (clientId: string, updates: Partial<Client>) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === clientId ? { ...c, ...updates } : c)),
    }));
    showToast(state.language === 'ar' ? 'تم تحديث بيانات الجهة' : 'Client updated');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...updates } }));
    showToast(state.language === 'ar' ? 'تم حفظ الإعدادات' : 'Settings saved');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      language: state.language,
      theme: 'light',
      projects: INITIAL_PROJECTS,
      tasks: INITIAL_TASKS,
      folders: generateInitialFolders(INITIAL_PROJECTS),
      documents: INITIAL_DOCUMENTS,
      employees: INITIAL_EMPLOYEES,
      clients: INITIAL_CLIENTS,
      activities: INITIAL_ACTIVITIES,
      notifications: INITIAL_NOTIFICATIONS,
      settings: INITIAL_SETTINGS,
    });
    showToast(
      state.language === 'ar' ? 'تمت استعادة البيانات التجريبية الافتراضية' : 'Demo data reset'
    );
  };

  return (
    <AppContext.Provider
      value={{
        language: state.language,
        setLanguage,
        toggleLanguage,
        theme: state.theme,
        setTheme,
        route,
        navigate,
        projects: state.projects,
        tasks: state.tasks,
        folders: state.folders,
        documents: state.documents,
        employees: state.employees,
        clients: state.clients,
        activities: state.activities,
        notifications: state.notifications,
        settings: state.settings,
        currentUser,
        toasts,
        showToast,
        generateNextProjectId,
        addProject,
        updateProject,
        updateProjectPhases,
        addProjectReport,
        addTask,
        updateTask,
        addTaskComment,
        addFolder,
        addDocument,
        renameDocument,
        updateDocumentMeta,
        reviewDocument,
        addEmployee,
        updateEmployee,
        addClient,
        updateClient,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
