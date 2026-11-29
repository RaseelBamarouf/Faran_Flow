import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Edit3,
  FolderKanban,
  Info,
  Mail,
  Phone,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react';
import { getEffectiveTaskStatus, useApp } from '../../context/AppContext';
import { Employee } from '../../types';
import { UI_STRINGS } from '../../i18n/translations';
import { Modal } from '../shared/Modal';
import { ProgressBar } from '../shared/ProgressBar';

export const EmployeesPage: React.FC = () => {
  const {
    language,
    employees,
    projects,
    tasks,
    route,
    navigate,
    addEmployee,
    updateEmployee,
  } = useApp();

  const isAr = language === 'ar';
  const ui = UI_STRINGS[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    route.filter?.employeeId || employees[0]?.id || ''
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);

  const [fullNameAr, setFullNameAr] = useState('');
  const [jobTitleAr, setJobTitleAr] = useState('');
  const [departmentAr, setDepartmentAr] = useState('');
  const [specializationAr, setSpecializationAr] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Employee['role']>('engineer');

  useEffect(() => {
    if (route.filter?.employeeId) {
      setSelectedEmpId(route.filter.employeeId);
    }
  }, [route.filter?.employeeId]);

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => (isAr ? e.departmentAr : e.departmentEn)))),
    [employees, isAr]
  );

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((e) => {
      if (deptFilter !== 'all') {
        const d = isAr ? e.departmentAr : e.departmentEn;
        if (d !== deptFilter) return false;
      }
      if (q) {
        const hit =
          e.id.toLowerCase().includes(q) ||
          e.fullNameAr.toLowerCase().includes(q) ||
          e.fullNameEn.toLowerCase().includes(q) ||
          e.jobTitleAr.toLowerCase().includes(q) ||
          e.specializationAr.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [employees, deptFilter, searchQuery, isAr]);

  const selectedEmp = useMemo(
    () => employees.find((e) => e.id === selectedEmpId) || filteredEmployees[0] || null,
    [employees, selectedEmpId, filteredEmployees]
  );

  const openAdd = () => {
    setEditingEmp(null);
    setFullNameAr('');
    setJobTitleAr('');
    setDepartmentAr('التصميم المعماري والعمراني');
    setSpecializationAr('');
    setEmail('demo.staff@jibalfaran-demo.example');
    setPhone('+966 50 000 0000');
    setRole('engineer');
    setFormOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setFullNameAr(emp.fullNameAr);
    setJobTitleAr(emp.jobTitleAr);
    setDepartmentAr(emp.departmentAr);
    setSpecializationAr(emp.specializationAr);
    setEmail(emp.email);
    setPhone(emp.phone);
    setRole(emp.role);
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!fullNameAr.trim() || !jobTitleAr.trim()) return;
    if (editingEmp) {
      updateEmployee(editingEmp.id, {
        fullNameAr: fullNameAr.trim(),
        fullNameEn: fullNameAr.trim(),
        jobTitleAr: jobTitleAr.trim(),
        jobTitleEn: jobTitleAr.trim(),
        departmentAr: departmentAr.trim(),
        departmentEn: departmentAr.trim(),
        specializationAr: specializationAr.trim(),
        specializationEn: specializationAr.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
      });
    } else {
      addEmployee({
        fullNameAr: fullNameAr.trim(),
        fullNameEn: fullNameAr.trim(),
        jobTitleAr: jobTitleAr.trim(),
        jobTitleEn: jobTitleAr.trim(),
        departmentAr: departmentAr.trim(),
        departmentEn: departmentAr.trim(),
        specializationAr: specializationAr.trim(),
        specializationEn: specializationAr.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
      });
    }
    setFormOpen(false);
  };

  const getEmpStats = (empId: string) => {
    const assignedProjects = projects.filter(
      (p) =>
        p.managerId === empId ||
        p.leadEngineerId === empId ||
        p.assignedEmployeeIds.includes(empId)
    );
    const empTasks = tasks.filter((t) => t.assignedToId === empId);
    const completed = empTasks.filter((t) => getEffectiveTaskStatus(t) === 'completed').length;
    const current = empTasks.filter(
      (t) => !['completed', 'cancelled'].includes(getEffectiveTaskStatus(t))
    ).length;
    return { assignedProjects, empTasks, completed, current };
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'دليل الموظفين وفرق العمل' : 'Employees & Project Teams Directory'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'تنسيق فرق المشاريع وتوزيع المهام الهندسية (بيانات تمثيلية تجريبية)'
              : 'Project team coordination and task workload overview (demonstration records)'}
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#14335D] whitespace-nowrap self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4 text-[#E3BE76]" />
          <span>{isAr ? 'إضافة موظف' : 'Add Employee'}</span>
        </button>
      </div>

      {/* Notice */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          {isAr
            ? 'سجلات الموظفين المعروضة هي بيانات تجريبية افتراضية لغرض تنسيق فرق المشاريع وتوزيع المهام فقط.'
            : 'Employee profiles shown here are fictional demonstration records solely for project team coordination.'}
        </span>
      </div>

      {/* Search & Filter */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? 'بحث بالاسم أو المسمى الوظيفي أو التخصص...' : 'Search by name, title, or specialization...'}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 sm:w-64"
        >
          <option value="all">{isAr ? 'جميع الأقسام' : 'All Departments'}</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Directory + Selected Profile Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الرقم' : 'ID'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الاسم الكامل' : 'Full Name'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المسمى الوظيفي' : 'Job Title'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'القسم' : 'Department'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'المشاريع' : 'Projects'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{isAr ? 'الحالية / المكتملة' : 'Active / Done'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredEmployees.map((emp) => {
                  const st = getEmpStats(emp.id);
                  const active = selectedEmp?.id === emp.id;
                  return (
                    <tr
                      key={emp.id}
                      onClick={() => setSelectedEmpId(emp.id)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-blue-50/60 dark:bg-blue-950/25'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-3 px-3 font-mono text-slate-500 whitespace-nowrap">{emp.id}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100">
                        {isAr ? emp.fullNameAr : emp.fullNameEn}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {isAr ? emp.jobTitleAr : emp.jobTitleEn}
                      </td>
                      <td className="py-3 px-3 text-slate-500">
                        {isAr ? emp.departmentAr : emp.departmentEn}
                      </td>
                      <td className="py-3 px-3 tabular-nums font-medium">
                        {st.assignedProjects.length}
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <span className="text-[#1D4E89] dark:text-blue-400 font-semibold">
                          {st.current}
                        </span>
                        <span className="mx-1 text-slate-400">/</span>
                        <span className="text-emerald-600 font-semibold">{st.completed}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Employee Profile Panel */}
        {selectedEmp && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 h-fit">
            {(() => {
              const stats = getEmpStats(selectedEmp.id);
              const totalT = stats.current + stats.completed;
              const completionRate = totalT > 0 ? Math.round((stats.completed / totalT) * 100) : 0;
              return (
                <>
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-[11px] font-mono text-slate-400">{selectedEmp.id}</span>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {isAr ? selectedEmp.fullNameAr : selectedEmp.fullNameEn}
                      </h2>
                      <p className="text-xs text-[#1D4E89] dark:text-blue-400 mt-0.5">
                        {isAr ? selectedEmp.jobTitleAr : selectedEmp.jobTitleEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEdit(selectedEmp)}
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-[#1D4E89]"
                      title={ui.edit}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {isAr ? selectedEmp.departmentAr : selectedEmp.departmentEn} ·{' '}
                        {isAr ? selectedEmp.specializationAr : selectedEmp.specializationEn}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-mono text-[11px] truncate">{selectedEmp.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="tabular-nums" dir="ltr">
                        {selectedEmp.phone}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-center">
                      <span className="text-[10px] text-slate-400 block">
                        {isAr ? 'المشاريع' : 'Projects'}
                      </span>
                      <span className="text-base font-bold tabular-nums">
                        {stats.assignedProjects.length}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-center">
                      <span className="text-[10px] text-slate-400 block">
                        {isAr ? 'مهام حالية' : 'Active'}
                      </span>
                      <span className="text-base font-bold text-[#1D4E89] dark:text-blue-400 tabular-nums">
                        {stats.current}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-center">
                      <span className="text-[10px] text-slate-400 block">
                        {isAr ? 'مكتملة' : 'Completed'}
                      </span>
                      <span className="text-base font-bold text-emerald-600 tabular-nums">
                        {stats.completed}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">
                      {isAr ? 'نسبة إنجاز المهام المسندة' : 'Assigned Task Completion'}
                    </span>
                    <ProgressBar value={completionRate} />
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <FolderKanban className="w-3.5 h-3.5 text-[#A67C37]" />
                      <span>{isAr ? 'المشاريع المسندة' : 'Assigned Projects'}</span>
                    </span>
                    {stats.assignedProjects.length === 0 ? (
                      <p className="text-[11px] text-slate-400">
                        {isAr ? 'لا توجد مشاريع مسندة' : 'No assigned projects'}
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {stats.assignedProjects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => navigate('project-details', { projectId: p.id })}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-start text-xs flex items-center justify-between gap-2"
                          >
                            <span className="font-medium truncate">
                              {isAr ? p.nameAr : p.nameEn}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400 shrink-0">
                              {p.actualProgress}%
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editingEmp
            ? isAr
              ? 'تعديل بيانات الموظف'
              : 'Edit Employee'
            : isAr
              ? 'إضافة موظف جديد (نموذج تجريبي)'
              : 'Add Employee (Demo)'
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
              {isAr ? 'الاسم الكامل' : 'Full Name'} *
            </label>
            <input
              type="text"
              value={fullNameAr}
              onChange={(e) => setFullNameAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              {isAr ? 'المسمى الوظيفي' : 'Job Title'} *
            </label>
            <input
              type="text"
              value={jobTitleAr}
              onChange={(e) => setJobTitleAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{isAr ? 'القسم' : 'Department'}</label>
            <input
              type="text"
              value={departmentAr}
              onChange={(e) => setDepartmentAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">
              {isAr ? 'التخصص' : 'Specialization'}
            </label>
            <input
              type="text"
              value={specializationAr}
              onChange={(e) => setSpecializationAr(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              {isAr ? 'البريد الإلكتروني' : 'Email'}
            </label>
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
        </div>
      </Modal>
    </div>
  );
};
