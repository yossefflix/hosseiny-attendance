'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
  LayoutDashboard, 
  CalendarDays, 
  FileSpreadsheet, 
  AlertTriangle, 
  Users, 
  History, 
  Settings,
  Flame,
  CloudCheck,
  CloudOff,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { logoutSystem } from './PasswordGate';

export type ActiveTab = 
  | 'dashboard'
  | 'daily_report'
  | 'monthly_report'
  | 'consolidated'
  | 'salaries'
  | 'late_employees'
  | 'employees'
  | 'advances'
  | 'deductions'
  | 'audit_log'
  | 'settings'
  | 'transfers';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  todayDateStr: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, todayDateStr }) => {
  const navScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = navScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setCanScrollRight(false);
      setCanScrollLeft(false);
      return;
    }
    const scrolled = Math.abs(el.scrollLeft);
    setCanScrollRight(scrolled > 4);
    setCanScrollLeft(scrolled < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const timer = setTimeout(updateScrollButtons, 150);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [updateScrollButtons]);

  const scrollNav = (direction: 'left' | 'right') => {
    const el = navScrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -260 : 260,
      behavior: 'smooth',
    });
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'daily_report', label: 'التقرير اليومي', icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'monthly_report', label: 'التقرير الشهري', icon: <FileSpreadsheet className="w-5 h-5" /> },
    { id: 'consolidated', label: 'الإجمالي 📊', icon: <span className="text-base">📊</span> },
    { id: 'salaries', label: 'المرتبات 💵', icon: <span className="text-base">💵</span> },
    { id: 'late_employees', label: 'المتأخرين ⚠️', icon: <AlertTriangle className="w-5 h-5 text-amber-400" /> },
    { id: 'employees', label: 'الموظفين', icon: <Users className="w-5 h-5" /> },
    { id: 'advances', label: 'السلف 💰', icon: <span className="text-base">💵</span> },
    { id: 'deductions', label: 'الخصومات 🔻', icon: <span className="text-base">🔻</span> },
    { id: 'audit_log', label: 'سجل التعديلات', icon: <History className="w-5 h-5" /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings className="w-5 h-5" /> },
    { id: 'transfers', label: 'انتقالات 🚗', icon: <span className="text-base">🚗</span> },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-xl">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Flame className="w-7 h-7 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
              نظام حضور الحسيني للتكييف
            </h1>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-2">
              <span>مركز الصيانة المعتمد والخدمات الفنية</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block"></span>
              <span className="text-emerald-400 flex items-center gap-1">
                <CloudCheck className="w-3.5 h-3.5" /> خادم DigitalOcean وبث لحظي (Socket.io Realtime)
              </span>
            </p>
          </div>
        </div>

        {/* Current Date Badge & Logout */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-800/80 border border-slate-700/60 px-4 py-2 rounded-xl flex items-center gap-2 shadow-inner">
            <CalendarDays className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-semibold text-slate-200">{todayDateStr}</span>
          </div>

          <button
            onClick={logoutSystem}
            title="قفل النظام / خروج"
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="relative max-w-7xl mx-auto bg-slate-950/60 border-t border-slate-800/60">
        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 z-10 flex items-center pr-1 pl-6 bg-gradient-to-l from-slate-950 via-slate-950/90 to-transparent pointer-events-none">
            <button
              type="button"
              onClick={() => scrollNav('right')}
              aria-label="التمرير لليمين"
              title="التمرير لليمين"
              className="pointer-events-auto w-8 h-8 rounded-full bg-slate-800/95 hover:bg-cyan-600 text-slate-200 hover:text-white border border-slate-700 hover:border-cyan-400 shadow-lg flex items-center justify-center transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        <div
          ref={navScrollRef}
          onScroll={updateScrollButtons}
          className="px-4 sm:px-6 lg:px-8 overflow-x-auto no-scrollbar scroll-smooth"
        >
          <nav className="flex space-x-1 space-x-reverse min-w-max py-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center pl-1 pr-6 bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent pointer-events-none">
            <button
              type="button"
              onClick={() => scrollNav('left')}
              aria-label="التمرير لليسار"
              title="التمرير لليسار"
              className="pointer-events-auto w-8 h-8 rounded-full bg-slate-800/95 hover:bg-cyan-600 text-slate-200 hover:text-white border border-slate-700 hover:border-cyan-400 shadow-lg flex items-center justify-center transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
