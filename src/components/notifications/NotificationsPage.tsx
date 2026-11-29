import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, FileText, FolderKanban, CalendarClock, CheckSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppNotification } from '../../types';

export const NotificationsPage: React.FC = () => {
  const { language, notifications, markNotificationRead, markAllNotificationsRead, navigate } =
    useApp();
  const isAr = language === 'ar';

  const [catFilter, setCatFilter] = useState<'all' | AppNotification['category']>('all');
  const [readFilter, setReadFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (catFilter !== 'all' && n.category !== catFilter) return false;
      if (readFilter === 'unread' && n.isRead) return false;
      if (readFilter === 'read' && !n.isRead) return false;
      return true;
    });
  }, [notifications, catFilter, readFilter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (cat: AppNotification['category']) => {
    switch (cat) {
      case 'project':
        return <FolderKanban className="w-4 h-4 text-[#1D4E89]" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-[#A67C37]" />;
      case 'deadline':
        return <CalendarClock className="w-4 h-4 text-red-600" />;
      case 'document':
        return <FileText className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'مركز الإشعارات والتنبيهات' : 'Notification Center'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? `لديك ${unreadCount} إشعارات غير مقروءة`
              : `You have ${unreadCount} unread notifications`}
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto"
        >
          <CheckCheck className="w-4 h-4 text-[#1D4E89]" />
          <span>{isAr ? 'تحديد الكل كمقروء' : 'Mark All as Read'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {[
            { id: 'all', ar: 'الكل', en: 'All' },
            { id: 'project', ar: 'المشاريع', en: 'Projects' },
            { id: 'task', ar: 'المهام', en: 'Tasks' },
            { id: 'deadline', ar: 'المواعيد', en: 'Deadlines' },
            { id: 'document', ar: 'المستندات', en: 'Documents' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id as typeof catFilter)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                catFilter === c.id
                  ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {isAr ? c.ar : c.en}
            </button>
          ))}
        </div>

        <select
          value={readFilter}
          onChange={(e) => setReadFilter(e.target.value as typeof readFilter)}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="all">{isAr ? 'مقروء وغير مقروء' : 'All statuses'}</option>
          <option value="unread">{isAr ? 'غير مقروء فقط' : 'Unread only'}</option>
          <option value="read">{isAr ? 'مقروء فقط' : 'Read only'}</option>
        </select>
      </div>

      {/* Notification List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            {isAr ? 'لا توجد إشعارات مطابقة' : 'No matching notifications'}
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !n.isRead ? 'bg-blue-50/35 dark:bg-blue-950/15' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                  {getIcon(n.category)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {isAr ? n.titleAr : n.titleEn}
                    </span>
                    {!n.isRead && (
                      <span className="text-[10px] font-semibold text-[#1D4E89] dark:text-blue-400">
                        {isAr ? 'غير مقروء' : 'Unread'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {isAr ? n.messageAr : n.messageEn}
                  </p>
                  <span className="text-[11px] text-slate-400 tabular-nums mt-1 block">
                    {n.timestamp}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {isAr ? 'تحديد كمقروء' : 'Mark Read'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    if (n.targetPage === 'project-details' && n.targetId) {
                      navigate('project-details', { projectId: n.targetId });
                    } else {
                      navigate(n.targetPage, {
                        filter: n.targetId ? { projectId: n.targetId } : undefined,
                      });
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D]"
                >
                  {isAr ? 'انتقال' : 'Open'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
