import React, { useState } from 'react';
import {
  Building2,
  Globe,
  Info,
  Moon,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PROJECT_STATUS_LABELS, TASK_STATUS_LABELS, tLabel } from '../../i18n/translations';
import { ProjectStatus, TaskStatus } from '../../types';
import { ProjectStatusBadge, TaskStatusBadge } from '../shared/StatusBadge';

export const SettingsPage: React.FC = () => {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    settings,
    employees,
    updateSettings,
    resetDemoData,
  } = useApp();

  const isAr = language === 'ar';
  const [newDocCat, setNewDocCat] = useState('');

  const handleAddDocCategory = () => {
    const val = newDocCat.trim();
    if (!val || settings.customDocumentCategoriesAr.includes(val)) return;
    updateSettings({
      customDocumentCategoriesAr: [...settings.customDocumentCategoriesAr, val],
    });
    setNewDocCat('');
  };

  const handleRemoveDocCategory = (cat: string) => {
    updateSettings({
      customDocumentCategoriesAr: settings.customDocumentCategoriesAr.filter((c) => c !== cat),
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'إعدادات النظام والملف التعريفي' : 'System Settings & Configuration'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'إدارة بيانات الشركة، تفضيلات الواجهة، المحاكاة التجريبية للأدوار، وتصنيفات النظام'
              : 'Company info, interface preferences, demo role switching, and workflow configurations'}
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isAr ? 'استعادة البيانات التجريبية' : 'Reset Demo Data'}</span>
        </button>
      </div>

      {/* Company Information (Verified Identity) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Building2 className="w-4 h-4 text-[#A67C37]" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isAr ? 'بيانات الشركة' : 'Company Information'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-500 mb-1">{isAr ? 'اسم الشركة' : 'Company Name'}</label>
            <input
              type="text"
              value={isAr ? settings.companyNameAr : settings.companyNameEn}
              onChange={(e) =>
                updateSettings(
                  isAr ? { companyNameAr: e.target.value } : { companyNameEn: e.target.value }
                )
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{isAr ? 'الموقع الرسمي' : 'Official Website'}</label>
            <input
              type="text"
              value={settings.companyWebsite}
              onChange={(e) => updateSettings({ companyWebsite: e.target.value })}
              dir="ltr"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{isAr ? 'المقر والعنوان' : 'Address'}</label>
            <input
              type="text"
              value={isAr ? settings.companyAddressAr : settings.companyAddressEn}
              onChange={(e) =>
                updateSettings(
                  isAr
                    ? { companyAddressAr: e.target.value }
                    : { companyAddressEn: e.target.value }
                )
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{isAr ? 'رقم الهاتف' : 'Phone'}</label>
            <input
              type="text"
              value={settings.companyPhone}
              onChange={(e) => updateSettings({ companyPhone: e.target.value })}
              dir="ltr"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* Demo Profile & Simulated Role Switching */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <ShieldCheck className="w-4 h-4 text-[#1D4E89]" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isAr
              ? 'ملف المستخدم التجريبي وتبديل الصلاحيات (للمعاينة فقط)'
              : 'Demo User Profile & Simulated Role Switching'}
          </h2>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-[11px] text-slate-500 dark:text-slate-400">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1D4E89]" />
          <span>
            {isAr
              ? 'لا يتضمن هذا النموذج الأولي خدمة مصادقة فعلية؛ يتم استخدام هذا التبديل لمعاينة تجربة المستخدم حسب الدور الوظيفي.'
              : 'Authentication is not part of this frontend phase. Use this switcher to preview role perspectives.'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-500 mb-1">
              {isAr ? 'الحساب التجريبي النشط' : 'Active Demo Employee'}
            </label>
            <select
              value={settings.currentEmployeeId}
              onChange={(e) => updateSettings({ currentEmployeeId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {isAr ? e.fullNameAr : e.fullNameEn}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-500 mb-1">
              {isAr ? 'الدور الوظيفي للمعاينة' : 'Simulated Role'}
            </label>
            <select
              value={settings.simulatedRole}
              onChange={(e) =>
                updateSettings({
                  simulatedRole: e.target.value as typeof settings.simulatedRole,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="executive">{isAr ? 'الإدارة التنفيذية' : 'Executive Management'}</option>
              <option value="project_manager">{isAr ? 'مدير مشاريع' : 'Project Manager'}</option>
              <option value="engineer">{isAr ? 'مهندس استشاري' : 'Consultant Engineer'}</option>
              <option value="document_controller">
                {isAr ? 'مراقب جودة ومستندات' : 'Document Controller'}
              </option>
            </select>
          </div>
        </div>
      </section>

      {/* Language, Theme & App Preferences */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isAr ? 'اللغة والمظهر وتفضيلات العرض' : 'Language, Theme & Display Preferences'}
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Globe className="w-4 h-4 text-[#1D4E89]" />
                <span>{isAr ? 'لغة الواجهة واتجاهها' : 'Interface Language & Direction'}</span>
              </span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setLanguage('ar')}
                  className={`px-3 py-1 rounded text-xs font-medium ${
                    language === 'ar'
                      ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  العربية (RTL)
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded text-xs font-medium ${
                    language === 'en'
                      ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  English (LTR)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                {theme === 'light' ? (
                  <Sun className="w-4 h-4 text-[#A67C37]" />
                ) : (
                  <Moon className="w-4 h-4 text-blue-400" />
                )}
                <span>{isAr ? 'سمة الألوان' : 'Color Theme'}</span>
              </span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`px-3 py-1 rounded text-xs font-medium ${
                    theme === 'light'
                      ? 'bg-white dark:bg-slate-900 text-[#0B1F3A] shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  {isAr ? 'فاتح' : 'Light'}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`px-3 py-1 rounded text-xs font-medium ${
                    theme === 'dark'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  {isAr ? 'داكن' : 'Dark'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>{isAr ? 'العرض الافتراضي لصفحة المشاريع' : 'Default Projects View'}</span>
              <select
                value={settings.defaultProjectView}
                onChange={(e) =>
                  updateSettings({
                    defaultProjectView: e.target.value as typeof settings.defaultProjectView,
                  })
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="table">{isAr ? 'جدول' : 'Table'}</option>
                <option value="cards">{isAr ? 'بطاقات' : 'Cards'}</option>
                <option value="kanban">{isAr ? 'كانبان' : 'Kanban'}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification & Automation Preferences */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
            {isAr ? 'تفضيلات التنبيهات وقواعد المتابعة' : 'Notification & Tracking Rules'}
          </h2>

          {[
            {
              key: 'notifyNewProjects' as const,
              ar: 'تنبيه عند إنشاء مشروع جديد',
              en: 'Notify on new project creation',
            },
            {
              key: 'notifyTaskAssignments' as const,
              ar: 'تنبيه عند إسناد مهمة جديدة',
              en: 'Notify on task assignment',
            },
            {
              key: 'notifyUpcomingDeadlines' as const,
              ar: 'تنبيه قبل اقتراب موعد التسليم',
              en: 'Notify ahead of approaching deadlines',
            },
            {
              key: 'notifyDocumentApprovals' as const,
              ar: 'تنبيه عند رفع مستند للاعتماد',
              en: 'Notify on document approval requests',
            },
            {
              key: 'autoFlagOverdue' as const,
              ar: 'تصنيف المشاريع المتجاوزة لتاريخ التسليم تلقائياً كـ "متأخر"',
              en: 'Automatically flag overdue projects as Delayed',
            },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-slate-700 dark:text-slate-300">
                {isAr ? item.ar : item.en}
              </span>
              <input
                type="checkbox"
                checked={settings[item.key]}
                onChange={(e) => updateSettings({ [item.key]: e.target.checked })}
                className="rounded border-slate-300 text-[#1D4E89]"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Statuses & Document Categories Configuration */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
            {isAr ? 'تكوين حالات المشاريع المعتمدة' : 'Configured Project Statuses'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((st) => (
              <ProjectStatusBadge key={st} status={st} lang={language} />
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
            {isAr ? 'تكوين حالات المهام والتكليفات' : 'Configured Task Statuses'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map((st) => (
              <TaskStatusBadge key={st} status={st} lang={language} />
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isAr ? 'تصنيفات المستندات والأرشيف' : 'Document Archive Categories'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {settings.customDocumentCategoriesAr.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <span>{cat}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveDocCategory(cat)}
                  className="text-slate-400 hover:text-red-600"
                  aria-label="Remove"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={newDocCat}
              onChange={(e) => setNewDocCat(e.target.value)}
              placeholder={isAr ? 'إضافة تصنيف مستند جديد...' : 'Add new document category...'}
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={handleAddDocCategory}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة' : 'Add'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
