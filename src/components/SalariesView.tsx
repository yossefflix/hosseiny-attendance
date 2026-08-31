'use client';

import React, { useState, useEffect } from 'react';
import { Employee, AttendanceRecord, AdvanceRecord, DeductionRecord } from '@/types';
import { AttendanceStore } from '@/lib/store';
import { exportPayrollToExcel } from '@/lib/excel';

interface SalariesViewProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  advances: AdvanceRecord[];
  deductions: DeductionRecord[];
  onRefresh: () => void;
}

const SALARIES_PASSWORD = '258369';

export default function SalariesView({
  employees,
  attendanceRecords,
  advances,
  deductions,
  onRefresh,
}: SalariesViewProps) {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [passInput, setPassInput] = useState<string>('');
  const [passError, setPassError] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('salaries_unlocked');
      if (saved === 'true') {
        setIsUnlocked(true);
      }
    }
  }, []);

  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null);
  const [editSalaryVal, setEditSalaryVal] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput === SALARIES_PASSWORD) {
      setIsUnlocked(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('salaries_unlocked', 'true');
      }
      setPassError('');
      setPassInput('');
    } else {
      setPassError('❌ كلمة السر غير صحيحة! يرجى التأكد وإعادة المحاولة.');
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('salaries_unlocked');
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-4 animate-fadeIn">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 text-center backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-emerald-500"></div>

          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-3xl mx-auto shadow-xl shadow-amber-500/10">
            🔒
          </div>

          <div>
            <h3 className="text-2xl font-black text-white">قسم المرتبات محمي</h3>
            <p className="text-slate-400 text-sm mt-1">
              يرجى إدخال كلمة السر الخاصة بالمرتبات للوصول للكشوفات والتفاصيل
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            {passError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-bold animate-shake">
                {passError}
              </div>
            )}
            <input
              type="password"
              placeholder="أدخل كلمة السر (258369)"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              autoFocus
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-4 py-3 text-center text-white text-lg tracking-widest font-mono focus:outline-none transition"
            />
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
            >
              <span>🔑</span> فتح قسم المرتبات
            </button>
          </form>
        </div>
      </div>
    );
  }

  const [yearNum, monthNum] = selectedMonth.split('-').map(Number);

  // Filter records for selected month
  const monthRecords = attendanceRecords.filter((r) => {
    if (!r.date) return false;
    const [rYear, rMonth] = r.date.split('-').map(Number);
    return rYear === yearNum && rMonth === monthNum;
  });

  const monthAdvances = advances.filter((a) => {
    if (!a.date) return false;
    const [aYear, aMonth] = a.date.split('-').map(Number);
    return aYear === yearNum && aMonth === monthNum;
  });

  const monthDeductions = deductions.filter((d) => {
    if (!d.date) return false;
    const [dYear, dMonth] = d.date.split('-').map(Number);
    return dYear === yearNum && dMonth === monthNum;
  });

  // Calculate Payroll Rows for each employee
  const payrollRows = employees.map((emp) => {
    const baseSalary = emp.base_salary || 0;
    const dailyRate = baseSalary > 0 ? baseSalary / 30 : 0;

    // Absent days count
    const empAtt = monthRecords.filter((r) => r.employee_id === emp.id);
    const absentDays = empAtt.filter((r) => r.status === 'absent').length;
    const absentDeduction = absentDays * dailyRate;

    // Advances
    const empAdv = monthAdvances.filter((a) => a.employee_id === emp.id);
    const advancesAmount = empAdv.reduce((sum, a) => sum + (a.amount || 0), 0);

    // Deductions (financial + days)
    const empDed = monthDeductions.filter((d) => d.employee_id === emp.id);
    const deductionsAmount = empDed.reduce((sum, d) => sum + (d.amount || 0), 0);
    const deductionDays = empDed.reduce((sum, d) => sum + (d.days || 0), 0);
    const daysDeductionAmount = deductionDays * dailyRate;

    const totalDeductions = absentDeduction + advancesAmount + deductionsAmount + daysDeductionAmount;
    const netSalary = baseSalary > 0 ? Math.max(0, baseSalary - totalDeductions) : 0;

    return {
      employee_id: emp.id,
      employee_name: emp.name,
      job_title: emp.job_title,
      base_salary: baseSalary,
      daily_rate: dailyRate,
      absent_days: absentDays,
      absent_deduction: absentDeduction,
      advances_amount: advancesAmount,
      deductions_amount: deductionsAmount,
      deduction_days: deductionDays,
      days_deduction_amount: daysDeductionAmount,
      total_deductions: totalDeductions,
      net_salary: netSalary,
    };
  });

  // Filtered rows
  const filteredRows = payrollRows.filter((r) =>
    r.employee_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.job_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Overall totals
  const totalBaseSalarySum = payrollRows.reduce((sum, r) => sum + r.base_salary, 0);
  const totalDeductionsSum = payrollRows.reduce((sum, r) => sum + r.total_deductions, 0);
  const totalNetSalarySum = payrollRows.reduce((sum, r) => sum + r.net_salary, 0);

  const handleStartEditSalary = (empId: string, currentSalary?: number) => {
    setEditingEmpId(empId);
    setEditSalaryVal(currentSalary ? String(currentSalary) : '');
  };

  const handleSaveSalary = async (empId: string) => {
    const val = parseFloat(editSalaryVal) || 0;
    setSaving(true);
    try {
      await AttendanceStore.updateEmployeeSalary(empId, val);
      setEditingEmpId(null);
      onRefresh();
    } catch (err) {
      console.error('Error updating salary:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    exportPayrollToExcel(selectedMonth, payrollRows);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-3">
              <span className="text-3xl">💵</span> قسم حساب المرتبات والخصومات التلقائية
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              خصم الغياب والسلف والخصومات المالية والأيام تلقائياً من المرتب الأساسي لحساب صافي الراتب
            </p>
          </div>
          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={handleExport}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-950/30 transition flex items-center gap-2"
            >
              <span>📊</span> تصدير كشف المرتبات لـ Excel
            </button>
            <button
              onClick={handleLock}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl font-bold text-sm border border-slate-700 transition flex items-center gap-1.5"
              title="قفل قسم المرتبات"
            >
              <span>🔒</span> قفل القسم
            </button>
          </div>
        </div>

        {/* Filters and Month Picker */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <div className="flex items-center gap-3 bg-slate-950/60 border border-slate-700/60 rounded-xl p-3">
            <span className="text-xs text-slate-400 font-bold whitespace-nowrap">📅 كشف مرتبات شهر:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 font-bold focus:outline-none focus:border-emerald-500 transition w-full"
            />
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 border border-slate-700/60 rounded-xl p-3">
            <span className="text-xs text-slate-400 font-bold whitespace-nowrap">🔍 تصفية الموظفين:</span>
            <input
              type="text"
              placeholder="ابحث باسم الموظف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500 transition w-full"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          <div className="bg-slate-950/60 border border-cyan-500/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-2xl">
              💰
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">إجمالي المرتبات الأساسية</p>
              <p className="text-xl font-black text-cyan-400 font-mono mt-0.5">
                {totalBaseSalarySum.toLocaleString('ar-EG')} <span className="text-xs font-sans text-cyan-300">ج.م</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-rose-500/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-2xl">
              📉
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">إجمالي الاستقطاعات والخصومات</p>
              <p className="text-xl font-black text-rose-400 font-mono mt-0.5">
                {totalDeductionsSum.toLocaleString('ar-EG', { maximumFractionDigits: 1 })} <span className="text-xs font-sans text-rose-300">ج.م</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-2xl">
              ✅
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">صافي المرتبات المستحقة للصرف</p>
              <p className="text-2xl font-black text-emerald-400 font-mono mt-0.5">
                {totalNetSalarySum.toLocaleString('ar-EG', { maximumFractionDigits: 1 })} <span className="text-xs font-sans text-emerald-300">ج.م</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Payroll Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-950/90 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-800">
                <th className="p-4 text-center w-12">#</th>
                <th className="p-4">اسم الموظف</th>
                <th className="p-4">المرتب الأساسي 💵</th>
                <th className="p-4 text-center">أجر اليوم</th>
                <th className="p-4">خصم الغياب 🔴</th>
                <th className="p-4">السلف المالية 💵</th>
                <th className="p-4">الخصومات والجزاءات 🔻</th>
                <th className="p-4">إجمالي الاستقطاعات</th>
                <th className="p-4 font-black text-emerald-400">صافي المرتب المستحق ✨</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-200">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-slate-500">
                    لا يوجد موظفين حالياً
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, index) => {
                  const isEditing = editingEmpId === row.employee_id;

                  return (
                    <tr key={row.employee_id} className="hover:bg-slate-800/40 transition">
                      <td className="p-4 text-center font-mono text-xs text-slate-500">{index + 1}</td>
                      <td className="p-4 font-bold text-white">
                        <div>{row.employee_name}</div>
                        <div className="text-xs text-slate-400 font-normal">{row.job_title}</div>
                      </td>

                      {/* Base Salary Cell */}
                      <td className="p-4">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              step="any"
                              value={editSalaryVal}
                              onChange={(e) => setEditSalaryVal(e.target.value)}
                              placeholder="أدخل المرتب"
                              autoFocus
                              className="w-28 bg-slate-950 border border-emerald-500 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none"
                            />
                            <button
                              onClick={() => handleSaveSalary(row.employee_id)}
                              disabled={saving}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded text-xs font-bold"
                            >
                              حفظ
                            </button>
                            <button
                              onClick={() => setEditingEmpId(null)}
                              className="text-slate-400 hover:text-white px-1"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-white text-base">
                              {row.base_salary > 0 ? `${row.base_salary.toLocaleString('ar-EG')} ج.م` : <span className="text-rose-400 text-xs">غير محدد</span>}
                            </span>
                            <button
                              onClick={() => handleStartEditSalary(row.employee_id, row.base_salary)}
                              className="text-slate-400 hover:text-emerald-400 text-xs p-1 rounded hover:bg-slate-800 transition"
                              title="تحديد أو تعديل المرتب الأساسي"
                            >
                              ✏️
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Daily Rate */}
                      <td className="p-4 text-center font-mono text-xs text-slate-400">
                        {row.daily_rate > 0 ? `${row.daily_rate.toFixed(1)} ج.م` : '-'}
                      </td>

                      {/* Absence Deduction */}
                      <td className="p-4 font-mono text-xs">
                        {row.absent_days > 0 ? (
                          <div>
                            <span className="text-rose-400 font-bold">
                              {row.absent_deduction.toFixed(1)} ج.م
                            </span>
                            <div className="text-[10px] text-slate-500">({row.absent_days} يوم غياب)</div>
                          </div>
                        ) : (
                          <span className="text-slate-600">0 ج.م</span>
                        )}
                      </td>

                      {/* Advances */}
                      <td className="p-4 font-mono text-xs text-amber-400 font-bold">
                        {row.advances_amount > 0 ? `${row.advances_amount.toLocaleString('ar-EG')} ج.م` : <span className="text-slate-600 font-normal">0 ج.م</span>}
                      </td>

                      {/* Deductions */}
                      <td className="p-4 font-mono text-xs">
                        {row.deductions_amount > 0 || row.deduction_days > 0 ? (
                          <div className="space-y-0.5">
                            {row.deductions_amount > 0 && <div className="text-rose-400">{row.deductions_amount} ج.م</div>}
                            {row.deduction_days > 0 && <div className="text-orange-400">{row.deduction_days} يوم ({row.days_deduction_amount.toFixed(1)} ج.م)</div>}
                          </div>
                        ) : (
                          <span className="text-slate-600">0 ج.م</span>
                        )}
                      </td>

                      {/* Total Deductions */}
                      <td className="p-4 font-mono font-bold text-rose-400 text-sm">
                        {row.total_deductions > 0 ? `${row.total_deductions.toFixed(1)} ج.م` : '0 ج.م'}
                      </td>

                      {/* Net Salary */}
                      <td className="p-4 font-mono font-black text-emerald-400 text-lg bg-emerald-950/20 border-r border-emerald-500/20">
                        {row.base_salary > 0 ? `${row.net_salary.toFixed(1)} ج.م` : <span className="text-slate-500 text-xs font-normal">حدد الراتب الأساسي</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
