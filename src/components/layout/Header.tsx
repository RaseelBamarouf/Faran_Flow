import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  CheckSquare,
  FileText,
  FolderKanban,
  Globe,
  Menu,
  Plus,
  Search,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UI_STRINGS } from '../../i18n/translations';
import { TODAY_ISO } from '../../data/mockData';

interface HeaderProps {
  onOpenMobileSidebar: () => void;
  onQuickNewProject: () => void;
  onQuickNewTask: () => void;
  onQuickUploadDoc: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileSidebar,
  onQuickNewProject,
  onQuickNewTask,
  onQuickUploadDoc,
}) => {
  const {
    language,
    toggleLanguage,
    projects,
    tasks,
    documents,
    employees,
    clients,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    currentUser,
    settings,
    navigate,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) setQuickOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node))
        setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const formattedDate = useMemo(() => {
    try {
      const d = new Date(TODAY_ISO + 'T12:00:00');
      return new Intl.DateTimeFormat(isAr ? 'ar-SA-u-ca-gregory' : 'en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(d);
    } catch {
      return TODAY_ISO;
    }
  }, [isAr]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedProjects = projects
      .filter(
        (p) =>
          p.id.toLowerCase().includes(q) ||
          p.nameAr.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.cityAr.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedTasks = tasks
      .filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.titleAr.toLowerCase().includes(q) ||
          t.titleEn.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedDocs = documents
      .filter(
        (d) =>
          d.nameAr.toLowerCase().includes(q) ||
          d.nameEn.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedEmployees = employees
      .filter(
        (e) =>
          e.fullNameAr.toLowerCase().includes(q) ||
          e.fullNameEn.toLowerCase().includes(q) ||
          e.jobTitleAr.toLowerCase().includes(q)
      )
      .slice(0, 2);

    const matchedClients = clients
      .filter(
        (c) =>
          c.organizationNameAr.toLowerCase().includes(q) ||
          c.organizationNameEn.toLowerCase().includes(q)
      )
      .slice(0, 2);

    return {
      projects: matchedProjects,
      tasks: matchedTasks,
      documents: matchedDocs,
      employees: matchedEmployees,
      clients: matchedClients,
      total:
        matchedProjects.length +
        matchedTasks.length +
        matchedDocs.length +
        matchedEmployees.length +
        matchedClients.length,
    };
  }, [searchQuery, projects, tasks, documents, employees, clients]);

  const roleLabel = useMemo(() => {
    const map = {
      executive: isAr ? 'الإدارة التنفيذية' : 'Executive',
      project_manager: isAr ? 'مدير مشاريع' : 'Project Manager',
      engineer: isAr ? 'مهندس استشاري' : 'Consultant Eng.',
      document_controller: isAr ? 'ضبط الوثائق' : 'Doc Controller',
    };
    return map[settings.simulatedRole];
  }, [settings.simulatedRole, isAr]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-4 no-print">
      {/* Right/Start: Mobile menu + Global Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          aria-label="Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div ref={searchRef} className="relative flex-1 min-w-0">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.globalSearchPlaceholder}
              className="w-full ps-9 pe-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-[#1D4E89] transition-colors"
            />
          </div>

          {searchFocused && searchResults && (
            <div className="absolute top-full mt-1.5 start-0 w-full min-w-[300px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl py-2 z-50 max-h-[380px] overflow-y-auto">
              {searchResults.total === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500">
                  {ui.searchNoResults}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {searchResults.projects.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-3 py-1 text-[11px] font-semibold text-slate-400">
                        {isAr ? 'المشاريع' : 'Projects'}
                      </div>
                      {searchResults.projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            navigate('project-details', { projectId: p.id });
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-start text-xs"
                        >
                          <FolderKanban className="w-4 h-4 text-[#1D4E89] shrink-0" />
                          <span className="font-mono text-slate-400 shrink-0">{p.id}</span>
                          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                            {isAr ? p.nameAr : p.nameEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.tasks.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-3 py-1 text-[11px] font-semibold text-slate-400">
                        {isAr ? 'المهام' : 'Tasks'}
                      </div>
                      {searchResults.tasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            navigate('tasks', { filter: { taskId: t.id } });
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-start text-xs"
                        >
                          <CheckSquare className="w-4 h-4 text-[#A67C37] shrink-0" />
                          <span className="font-mono text-slate-400 shrink-0">{t.id}</span>
                          <span className="text-slate-800 dark:text-slate-200 truncate">
                            {isAr ? t.titleAr : t.titleEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.documents.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-3 py-1 text-[11px] font-semibold text-slate-400">
                        {isAr ? 'المستندات' : 'Documents'}
                      </div>
                      {searchResults.documents.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            navigate('documents', { filter: { documentId: d.id } });
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-start text-xs"
                        >
                          <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="text-slate-800 dark:text-slate-200 truncate">
                            {isAr ? d.nameAr : d.nameEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.employees.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-3 py-1 text-[11px] font-semibold text-slate-400">
                        {isAr ? 'الموظفون' : 'Employees'}
                      </div>
                      {searchResults.employees.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => {
                            navigate('employees', { filter: { employeeId: e.id } });
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-start text-xs"
                        >
                          <Users className="w-4 h-4 text-slate-500 shrink-0" />
                          <span className="text-slate-800 dark:text-slate-200 truncate">
                            {isAr ? e.fullNameAr : e.fullNameEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.clients.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-3 py-1 text-[11px] font-semibold text-slate-400">
                        {isAr ? 'العملاء والجهات' : 'Clients'}
                      </div>
                      {searchResults.clients.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            navigate('clients');
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-start text-xs"
                        >
                          <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
                          <span className="text-slate-800 dark:text-slate-200 truncate">
                            {isAr ? c.organizationNameAr : c.organizationNameEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Left/End: Date, Quick Action, Language, Notifications, User Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Current Date */}
        <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5 text-[#A67C37]" />
          <span className="tabular-nums">{formattedDate}</span>
        </div>

        {/* Quick Action Menu */}
        <div ref={quickRef} className="relative">
          <button
            type="button"
            onClick={() => setQuickOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-[#E3BE76]" />
            <span className="hidden sm:inline">{ui.quickActions}</span>
          </button>

          {quickOpen && (
            <div className="absolute top-full mt-1.5 end-0 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1.5 z-50">
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  onQuickNewProject();
                }}
                className="w-full px-3.5 py-2 text-xs text-start flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <FolderKanban className="w-4 h-4 text-[#1D4E89]" />
                <span>{ui.newProject}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  onQuickNewTask();
                }}
                className="w-full px-3.5 py-2 text-xs text-start flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <CheckSquare className="w-4 h-4 text-[#A67C37]" />
                <span>{ui.newTask}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  onQuickUploadDoc();
                }}
                className="w-full px-3.5 py-2 text-xs text-start flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>{ui.uploadDocument}</span>
              </button>
            </div>
          )}
        </div>

        {/* Language Switcher */}
        <button
          type="button"
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          title={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
        >
          <Globe className="w-3.5 h-3.5 text-[#1D4E89] dark:text-blue-400" />
          <span>{isAr ? 'EN' : 'عربي'}</span>
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            aria-label={ui.notifications}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute top-full mt-1.5 end-0 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {ui.notifications} ({unreadCount})
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[11px] font-medium text-[#1D4E89] dark:text-blue-400 hover:underline"
                >
                  {ui.markAllRead}
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    {ui.noNotifications}
                  </div>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        if (n.targetPage === 'project-details' && n.targetId) {
                          navigate('project-details', { projectId: n.targetId });
                        } else {
                          navigate(n.targetPage, {
                            filter: n.targetId ? { projectId: n.targetId } : undefined,
                          });
                        }
                      }}
                      className={`w-full px-4 py-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors ${
                        !n.isRead ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {isAr ? n.titleAr : n.titleEn}
                        </span>
                        {!n.isRead && (
                          <span className="text-[10px] font-medium text-[#1D4E89] dark:text-blue-400">
                            {isAr ? 'جديد' : 'New'}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {isAr ? n.messageAr : n.messageEn}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block tabular-nums">
                        {n.timestamp}
                      </span>
                    </button>
                  ))
                )}
              </div>
              <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('notifications');
                  }}
                  className="w-full text-center text-xs font-medium text-[#1D4E89] dark:text-blue-400 hover:underline"
                >
                  {ui.viewAllNotifications}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <button
          type="button"
          onClick={() => navigate('settings')}
          className="flex items-center gap-2.5 ps-2 pe-1 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          title={isAr ? 'إعدادات الحساب التجريبي' : 'Demo Profile Settings'}
        >
          <div className="w-8 h-8 rounded-lg bg-[#0B1F3A] text-[#E3BE76] text-xs font-bold flex items-center justify-center shrink-0">
            {isAr ? 'م' : 'JF'}
          </div>
          <div className="hidden md:block text-start max-w-[140px]">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {(isAr ? currentUser.fullNameAr : currentUser.fullNameEn).split('(')[0].trim()}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
              {roleLabel}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};
