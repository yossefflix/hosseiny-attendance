'use client';

import React, { useState } from 'react';
import { Employee, AttendanceRecord, AdvanceRecord, DeductionRecord } from '@/types';
import { exportConsolidatedReportToExcel } from '@/lib/excel';

interface ConsolidatedSummaryViewProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  advances: AdvanceRecord[];
  deductions: DeductionRecord[];
}

export default function ConsolidatedSummaryView({
  employees,
  attendanceRecords,
  advances,
  deductions,
}: ConsolidatedSummaryViewProps) {
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [searchTerm, setSearchTerm] = useState<string>('');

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

  // Calculate totals
  const totalAdvancesSum = monthAdvances.reduce((sum, a) => sum + (a.amount || 0), 0);
  const totalDeductionsAmount = monthDeductions.reduce((sum, d) => sum + (d.amount || 0), 0);
  const totalDeductionsDays = monthDeductions.reduce((sum, d) => sum + (d.days || 0), 0);

  // Filter employees by search
  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.job_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    exportConsolidatedReportToExcel(selectedMonth, employees, attendanceRecords, advances, deductions);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-3">
              <span className="text-3xl">📊</span> التقرير الموحد الشامل (الإجمالي)
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              تجميع التقرير الشهري للحضور، الغياب، السلف، والخصومات لكل الموظفين في مكان وشيت واحد
            </p>
          </div>
          <button
            onClick={handleExport}
            className="self-start md:self-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-950/30 transition flex items-center gap-2"
          >
            <span>📥</span> تصدير التقرير الشامل إلى Excel
          </button>
        </div>

        {/* Filters and Month Picker */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <div className="flex items-center gap-3 bg-slate-950/60 border border-slate-700/60 rounded-xl p-3">
            <span className="text-xs text-slate-400 font-bold whitespace-nowrap">📅 اختيار الشهر والسنة:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 font-bold focus:outline-none focus:border-cyan-500 transition w-full"
            />
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 border border-slate-700/60 rounded-xl p-3">
            <span className="text-xs text-slate-400 font-bold whitespace-nowrap">🔍 بحث بالاسم/الوظيفة:</span>
            <input
              type="text"
              placeholder="ابحث باسم الموظف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-500 transition w-full"
            />
          </div>
        </div>

        {/* Key Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <div className="bg-slate-950/60 border border-cyan-500/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-2xl">
              👥
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">عدد الموظفين النشطين</p>
              <p className="text-xl font-black text-cyan-400 font-mono mt-0.5">
                {employees.filter((e) => e.status === 'active').length} <span className="text-xs font-sans text-cyan-300">موظف</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-amber-500/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-2xl">
              💵
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">إجمالي سلف الشهر</p>
              <p className="text-xl font-black text-amber-400 font-mono mt-0.5">
                {totalAdvancesSum.toLocaleString('ar-EG')} <span className="text-xs font-sans text-amber-300">ج.م</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-rose-500/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-2xl">
              🔻
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">إجمالي خصومات الشهر المالية</p>
              <p className="text-xl font-black text-rose-400 font-mono mt-0.5">
                {totalDeductionsAmount.toLocaleString('ar-EG')} <span className="text-xs font-sans text-rose-300">ج.م</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-orange-500/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-2xl">
              📅
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">إجمالي خصومات الأيام</p>
              <p className="text-xl font-black text-orange-400 font-mono mt-0.5">
                {totalDeductionsDays.toLocaleString('ar-EG')} <span className="text-xs font-sans text-orange-300">يوم</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Consolidated Master Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-950/90 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-800">
                <th className="p-4 text-center w-12">#</th>
                <th className="p-4">اسم الموظف والوظيفة</th>
                <th className="p-4 text-center">أيام الحضور 🟢</th>
                <th className="p-4 text-center">التأخير 🟡</th>
                <th className="p-4 text-center">الغياب 🔴</th>
                <th className="p-4 text-center">إجازة / مأمورية</th>
                <th className="p-4">إجمالي السلف 💵</th>
                <th className="p-4">الخصومات (مالية / أيام) 🔻</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-200">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-500">
                    لا يوجد موظفين يطابقون خيارات البحث
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp, index) => {
                  const empAtt = monthRecords.filter((r) => r.employee_id === emp.id);
                  const presentCount = empAtt.filter((r) => r.status === 'present').length;
                  const lateCount = empAtt.filter((r) => r.status === 'late' || r.status === 'severe_late').length;
                  const absentCount = empAtt.filter((r) => r.status === 'absent').length;
                  const leaveCount = empAtt.filter((r) => r.status === 'leave').length;
                  const missionCount = empAtt.filter((r) => r.status === 'mission').length;

                  const empAdv = monthAdvances.filter((a) => a.employee_id === emp.id);
                  const empAdvTotal = empAdv.reduce((sum, a) => sum + (a.amount || 0), 0);

                  const empDed = monthDeductions.filter((d) => d.employee_id === emp.id);
                  const empDedTotal = empDed.reduce((sum, d) => sum + (d.amount || 0), 0);
                  const empDedDaysTotal = empDed.reduce((sum, d) => sum + (d.days || 0), 0);

                  return (
                    <tr key={emp.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-4 text-center font-mono text-xs text-slate-500">{index + 1}</td>
                      <td className="p-4">
                        <div className="font-bold text-white text-base">{emp.name}</div>
                        <div className="text-xs text-slate-400">{emp.job_title}</div>
                      </td>
                      <td className="p-4 text-center font-mono font-bold text-emerald-400 text-base">
                        {presentCount}
                      </td>
                      <td className="p-4 text-center font-mono text-amber-400">
                        {lateCount}
                      </td>
                      <td className="p-4 text-center font-mono font-bold text-rose-400 text-base">
                        {absentCount}
                      </td>
                      <td className="p-4 text-center font-mono text-slate-300 text-xs">
                        {leaveCount > 0 && <span className="text-blue-400 ml-2">{leaveCount} إجازة</span>}
                        {missionCount > 0 && <span className="text-purple-400">{missionCount} مأمورية</span>}
                        {leaveCount === 0 && missionCount === 0 && <span className="text-slate-600">-</span>}
                      </td>
                      <td className="p-4 font-bold font-mono text-amber-400">
                        {empAdvTotal > 0 ? (
                          <span>{empAdvTotal.toLocaleString('ar-EG')} ج.م</span>
                        ) : (
                          <span className="text-slate-600 font-normal">0 ج.م</span>
                        )}
                      </td>
                      <td className="p-4 font-mono">
                        <div className="flex items-center gap-2 flex-wrap">
                          {empDedTotal > 0 && (
                            <span className="text-rose-400 bg-rose-950/40 border border-rose-800/40 px-2 py-0.5 rounded text-xs">
                              {empDedTotal.toLocaleString('ar-EG')} ج.م
                            </span>
                          )}
                          {empDedDaysTotal > 0 && (
                            <span className="text-orange-400 bg-orange-950/40 border border-orange-800/40 px-2 py-0.5 rounded text-xs">
                              {empDedDaysTotal.toLocaleString('ar-EG')} يوم
                            </span>
                          )}
                          {empDedTotal === 0 && empDedDaysTotal === 0 && (
                            <span className="text-slate-600">0</span>
                          )}
                        </div>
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
