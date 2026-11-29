import React from 'react';
import {
  BarChart3,
  Building2,
  CalendarRange,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  FolderOpen,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NAV_LABELS, UI_STRINGS, tLabel } from '../../i18n/translations';
import { NavPage } from '../../types';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavPage; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'projects', icon: FolderKanban },
  { id: 'tasks', icon: CheckSquare },
  { id: 'timeline', icon: CalendarRange },
  { id: 'documents', icon: FolderOpen },
  { id: 'employees', icon: Users },
  { id: 'clients', icon: Building2 },
  { id: 'reports', icon: BarChart3 },
  { id: 'settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { language, route, navigate } = useApp();
  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const isActive = (id: NavPage) => {
    if (id === 'projects' && route.page === 'project-details') return true;
    return route.page === id;
  };

  const handleNav = (id: NavPage) => {
    navigate(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed lg:sticky top-0 start-0 z-40 h-screen bg-[#0B1F3A] text-slate-100 flex flex-col border-e border-slate-800/80 transition-all duration-200 shrink-0 no-print ${
          collapsed ? 'w-[74px]' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : isAr ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Block */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-3 text-start min-w-0"
          >
            {/* Geometric architectural mountain & grid crest */}
            <div className="w-9 h-9 rounded-lg bg-[#14335D] border border-[#C59B4E]/40 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
                <path
                  d="M4 24L12.5 10L18 18.5L22 13L28 24H4Z"
                  stroke="#C59B4E"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path d="M10 24L15 16L20 24" stroke="#93C5FD" strokeWidth="1.5" />
              </svg>
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-sm font-bold tracking-wide text-white whitespace-nowrap truncate">
                  JIBAL FARAN
                </div>
                <div className="text-[11px] text-slate-300/85 whitespace-nowrap truncate">
                  {isAr ? 'نظام إدارة المشاريع' : 'Project Management System'}
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label={ui.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.id);
            const label = tLabel(NAV_LABELS[item.id], language);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                title={collapsed ? label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1D4E89] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active ? 'text-[#E3BE76]' : 'text-slate-400'
                  }`}
                />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Collapse Control */}
        <div className="p-3 border-t border-white/10 hidden lg:block shrink-0">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            {isAr ? (
              collapsed ? (
                <ChevronLeft className="w-4 h-4" />
              ) : (
                <>
                  <ChevronRight className="w-4 h-4" />
                  <span>{ui.collapseSidebar}</span>
                </>
              )
            ) : collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span>{ui.collapseSidebar}</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
