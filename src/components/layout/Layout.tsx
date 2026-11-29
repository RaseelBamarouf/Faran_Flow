import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { DashboardPage } from '../dashboard/DashboardPage';
import { ProjectsPage } from '../projects/ProjectsPage';
import { ProjectDetailsPage } from '../projects/ProjectDetailsPage';
import { TasksPage } from '../tasks/TasksPage';
import { TimelinePage } from '../timeline/TimelinePage';
import { DocumentsPage } from '../documents/DocumentsPage';
import { EmployeesPage } from '../employees/EmployeesPage';
import { ClientsPage } from '../clients/ClientsPage';
import { ReportsPage } from '../reports/ReportsPage';
import { NotificationsPage } from '../notifications/NotificationsPage';
import { SettingsPage } from '../settings/SettingsPage';
import { ToastContainer } from '../shared/ToastContainer';
import { ProjectFormModal } from '../projects/ProjectFormModal';
import { TaskFormModal } from '../tasks/TaskFormModal';
import { DocumentUploadModal } from '../documents/DocumentUploadModal';

export const Layout: React.FC = () => {
  const { route, language } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [quickProjectOpen, setQuickProjectOpen] = useState(false);
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [quickDocOpen, setQuickDocOpen] = useState(false);

  const renderPage = () => {
    switch (route.page) {
      case 'dashboard':
        return <DashboardPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'project-details':
        return <ProjectDetailsPage />;
      case 'tasks':
        return <TasksPage />;
      case 'timeline':
        return <TimelinePage />;
      case 'documents':
        return <DocumentsPage />;
      case 'employees':
        return <EmployeesPage />;
      case 'clients':
        return <ClientsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen flex bg-[#F6F8FA] dark:bg-slate-950 text-slate-900 dark:text-slate-100"
    >
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onOpenMobileSidebar={() => setMobileOpen(true)}
          onQuickNewProject={() => setQuickProjectOpen(true)}
          onQuickNewTask={() => setQuickTaskOpen(true)}
          onQuickUploadDoc={() => setQuickDocOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {renderPage()}
        </main>

        <footer className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-[11px] text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <span>
            {language === 'ar'
              ? 'شركة جبال فاران للاستشارات الهندسية والمهنية — نظام إدارة المشاريع (نموذج واجهة أمامية)'
              : 'Jibal Faran Engineering & Professional Consulting Co. — PMS Frontend Prototype'}
          </span>
          <span className="tabular-nums">
            {language === 'ar'
              ? 'مكة المكرمة · +966 56 559 6536 · jibalfaran.com'
              : 'Makkah, Saudi Arabia · +966 56 559 6536 · jibalfaran.com'}
          </span>
        </footer>
      </div>

      <ProjectFormModal
        isOpen={quickProjectOpen}
        onClose={() => setQuickProjectOpen(false)}
      />
      <TaskFormModal isOpen={quickTaskOpen} onClose={() => setQuickTaskOpen(false)} />
      <DocumentUploadModal
        isOpen={quickDocOpen}
        onClose={() => setQuickDocOpen(false)}
      />
      <ToastContainer />
    </div>
  );
};
