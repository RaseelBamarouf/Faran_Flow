import React, { useMemo, useState } from 'react';
import {
  Building2,
  Edit3,
  FolderKanban,
  Info,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
} from 'lucide-react';
import { getEffectiveProjectStatus, useApp } from '../../context/AppContext';
import { Client } from '../../types';
import { UI_STRINGS } from '../../i18n/translations';
import { Modal } from '../shared/Modal';
import { ProjectStatusBadge } from '../shared/StatusBadge';

export const ClientsPage: React.FC = () => {
  const {
    language,
    clients,
    projects,
    settings,
    navigate,
    addClient,
    updateClient,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || '');

  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [orgNameAr, setOrgNameAr] = useState('');
  const [orgTypeAr, setOrgTypeAr] = useState('قطاع خاص');
  const [contactPersonAr, setContactPersonAr] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cityAr, setCityAr] = useState('مكة المكرمة');
  const [notesAr, setNotesAr] = useState('');

  const cities = useMemo(
    () => Array.from(new Set(clients.map((c) => (isAr ? c.cityAr : c.cityEn)))),
    [clients, isAr]
  );

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((c) => {
      if (cityFilter !== 'all') {
        const ct = isAr ? c.cityAr : c.cityEn;
        if (ct !== cityFilter) return false;
      }
      if (q) {
        const hit =
          c.id.toLowerCase().includes(q) ||
          c.organizationNameAr.toLowerCase().includes(q) ||
          c.organizationNameEn.toLowerCase().includes(q) ||
          c.cityAr.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [clients, cityFilter, searchQuery, isAr]);

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === selectedClientId) || filteredClients[0] || null,
    [clients, selectedClientId, filteredClients]
  );

  const openAdd = () => {
    setEditingClient(null);
    setOrgNameAr('');
    setOrgTypeAr('شركة تطوير عقاري');
    setContactPersonAr('مكتب إدارة المشاريع (بيانات تجريبية)');
    setEmail('contact@client-demo.example');
    setPhone('+966 12 000 0000');
    setCityAr('مكة المكرمة');
    setNotesAr('');
    setFormOpen(true);
  };

  const openEdit = (c: Client) => {
    setEditingClient(c);
    setOrgNameAr(c.organizationNameAr);
    setOrgTypeAr(c.organizationTypeAr);
    setContactPersonAr(c.contactPersonAr);
    setEmail(c.email);
    setPhone(c.phone);
    setCityAr(c.cityAr);
    setNotesAr(c.notesAr);
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!orgNameAr.trim()) return;
    if (editingClient) {
      updateClient(editingClient.id, {
        organizationNameAr: orgNameAr.trim(),
        organizationNameEn: orgNameAr.trim(),
        organizationTypeAr: orgTypeAr.trim(),
        organizationTypeEn: orgTypeAr.trim(),
        contactPersonAr: contactPersonAr.trim(),
        contactPersonEn: contactPersonAr.trim(),
        email: email.trim(),
        phone: phone.trim(),
        cityAr: cityAr.trim(),
        cityEn: cityAr.trim(),
        notesAr: notesAr.trim(),
        notesEn: notesAr.trim(),
      });
    } else {
      addClient({
        organizationNameAr: orgNameAr.trim(),
        organizationNameEn: orgNameAr.trim(),
        organizationTypeAr: orgTypeAr.trim(),
        organizationTypeEn: orgTypeAr.trim(),
        contactPersonAr: contactPersonAr.trim(),
        contactPersonEn: contactPersonAr.trim(),
        email: email.trim(),
        phone: phone.trim(),
        cityAr: cityAr.trim(),
        cityEn: cityAr.trim(),
        notesAr: notesAr.trim(),
        notesEn: notesAr.trim(),
      });
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'دليل العملاء والجهات' : 'Clients & Stakeholders Directory'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'إدارة بيانات الجهات المالكة والمشاريع المرتبطة بها'
              : 'Manage client organizations and associated engineering projects'}
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#E3BE76]" />
          <span>{isAr ? 'إضافة عميل / جهة' : 'Add Client'}</span>
        </button>
      </div>

      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 text-xs text-[#1D4E89] dark:text-blue-300">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          {isAr
            ? 'سجلات العملاء وبيانات التواصل المعروضة هي بيانات تنظيمية تجريبية للعرض فقط ولا تتضمن جهات اتصال شخصية.'
            : 'Client records and contact fields are sample organizational demonstration data.'}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? 'بحث باسم الجهة أو المدينة...' : 'Search by organization or city...'}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
        </div>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 sm:w-56"
        >
          <option value="all">{isAr ? 'جميع المدن' : 'All Cities'}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الرمز' : 'ID'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'اسم الجهة' : 'Organization'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'التصنيف' : 'Type'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المدينة' : 'City'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المشاريع' : 'Projects'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredClients.map((c) => {
                  const relatedCount = projects.filter((p) => p.clientId === c.id).length;
                  const active = selectedClient?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedClientId(c.id)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-blue-50/60 dark:bg-blue-950/25'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-3 px-3 font-mono text-slate-500 whitespace-nowrap">{c.id}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100">
                        {isAr ? c.organizationNameAr : c.organizationNameEn}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {isAr ? c.organizationTypeAr : c.organizationTypeEn}
                      </td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {isAr ? c.cityAr : c.cityEn}
                      </td>
                      <td className="py-3 px-3 tabular-nums font-semibold text-[#1D4E89] dark:text-blue-400">
                        {relatedCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Client Details */}
        {selectedClient && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 h-fit">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-lg bg-[#0B1F3A] text-[#E3BE76] shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-mono text-slate-400">{selectedClient.id}</span>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {isAr ? selectedClient.organizationNameAr : selectedClient.organizationNameEn}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {isAr ? selectedClient.organizationTypeAr : selectedClient.organizationTypeEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openEdit(selectedClient)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-[#1D4E89]"
                title={ui.edit}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <span className="text-slate-400">{isAr ? 'جهة التواصل:' : 'Contact:'}</span>{' '}
                {isAr ? selectedClient.contactPersonAr : selectedClient.contactPersonEn}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{isAr ? selectedClient.cityAr : selectedClient.cityEn}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-mono text-[11px]">{selectedClient.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="tabular-nums" dir="ltr">
                  {selectedClient.phone}
                </span>
              </div>
              {selectedClient.notesAr && (
                <p className="text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg mt-2">
                  {isAr ? selectedClient.notesAr : selectedClient.notesEn}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5 text-[#A67C37]" />
                <span>{isAr ? 'المشاريع المرتبطة' : 'Associated Projects'}</span>
              </span>
              {(() => {
                const rel = projects.filter((p) => p.clientId === selectedClient.id);
                if (rel.length === 0) {
                  return (
                    <p className="text-[11px] text-slate-400">
                      {isAr ? 'لا توجد مشاريع مرتبطة' : 'No associated projects'}
                    </p>
                  );
                }
                return (
                  <div className="space-y-2">
                    {rel.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => navigate('project-details', { projectId: p.id })}
                        className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-start flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">
                            {isAr ? p.nameAr : p.nameEn}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">{p.id}</div>
                        </div>
                        <ProjectStatusBadge
                          status={getEffectiveProjectStatus(p, settings.autoFlagOverdue)}
                          lang={language}
                        />
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Client Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editingClient
            ? isAr
              ? 'تعديل بيانات العميل'
              : 'Edit Client'
            : isAr
              ? 'إضافة عميل / جهة جديدة'
              : 'Add New Client'
        }
        maxWidthClass="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
            >
              {ui.cancel}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white"
            >
              {ui.save}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">
              {isAr ? 'اسم الجهة / المؤسسة' : 'Organization Name'} *
            </label>
            <input
              type="text"
              value={orgNameAr}
              onChange={(e) => setOrgNameAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              {isAr ? 'نوع الجهة' : 'Organization Type'}
            </label>
            <input
              type="text"
              value={orgTypeAr}
              onChange={(e) => setOrgTypeAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{isAr ? 'المدينة' : 'City'}</label>
            <input
              type="text"
              value={cityAr}
              onChange={(e) => setCityAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">
              {isAr ? 'مسؤول التواصل / القسم' : 'Contact Person / Office'}
            </label>
            <input
              type="text"
              value={contactPersonAr}
              onChange={(e) => setContactPersonAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{isAr ? 'البريد' : 'Email'}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{isAr ? 'الهاتف' : 'Phone'}</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">{isAr ? 'ملاحظات' : 'Notes'}</label>
            <textarea
              rows={2}
              value={notesAr}
              onChange={(e) => setNotesAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
