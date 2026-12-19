import { Employee, AttendanceRecord, AuditLog, SystemSettings, AttendanceStatus, AdvanceRecord, DeductionRecord } from '@/types';

const STORAGE_KEYS = {
  EMPLOYEES: 'hosseiny_employees_v7',
  ATTENDANCE: 'hosseiny_attendance_v7',
  AUDIT_LOGS: 'hosseiny_audit_logs_v7',
  ADVANCES: 'hosseiny_advances_v7',
  DEDUCTIONS: 'hosseiny_deductions_v7',
  SETTINGS: 'hosseiny_settings_v7',
};

export const DEFAULT_SETTINGS: SystemSettings = {
  work_start_time: '09:00',
  late_start_time: '10:00',
  severe_late_time: '11:00',
};

const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'emp-1', name: 'احمد سريع', phone: '', job_title: 'فني تكييف', status: 'active' },
  { id: 'emp-2', name: 'محمد سمير', phone: '', job_title: 'فني تكييف', status: 'active' },
  { id: 'emp-3', name: 'عمر حسن', phone: '', job_title: 'فني صيانة', status: 'active' },
  { id: 'emp-4', name: 'شريف محمود', phone: '', job_title: 'فني تكييف', status: 'active' },
  { id: 'emp-5', name: 'مؤمن', phone: '', job_title: 'مساعد فني', status: 'active' },
  { id: 'emp-6', name: 'كريم عيد', phone: '', job_title: 'فني تركيبات', status: 'active' },
  { id: 'emp-7', name: 'عمرو خالد', phone: '', job_title: 'مهندس تبريد وتكييف', status: 'active' },
  { id: 'emp-8', name: 'سيد ربيع', phone: '', job_title: 'فني صيانة', status: 'active' },
  { id: 'emp-9', name: 'خالد سيد', phone: '', job_title: 'فني تكييف', status: 'active' },
  { id: 'emp-10', name: 'شريف احمد', phone: '', job_title: 'فني تركيبات', status: 'active' },
  { id: 'emp-11', name: 'عبد الله ممدوح', phone: '', job_title: 'فني تكييف', status: 'active' },
  { id: 'emp-12', name: 'احمد شعبان', phone: '', job_title: 'فني صيانة', status: 'active' },
  { id: 'emp-13', name: 'محمود احمد', phone: '', job_title: 'مشرف موقع', status: 'active' },
  { id: 'emp-14', name: 'احمد جلال', phone: '', job_title: 'فني تكييف', status: 'active' },
  { id: 'emp-15', name: 'علاء هشام', phone: '', job_title: 'مهندس تبريد', status: 'active' },
  { id: 'emp-16', name: 'عبد الرحمن حسن', phone: '', job_title: 'فني صيانة', status: 'active' },
  { id: 'emp-17', name: 'اشرف ابراهيم', phone: '', job_title: 'فني تكييف', status: 'active' },
  { id: 'emp-18', name: 'يوسف شعبان', phone: '', job_title: 'مساعد فني', status: 'active' },
  { id: 'emp-19', name: 'يوسف احمد', phone: '', job_title: 'فني تركيبات', status: 'active' },
  { id: 'emp-20', name: 'منار سيد', phone: '', job_title: 'إداري', status: 'active' },
  { id: 'emp-21', name: 'زينب علي', phone: '', job_title: 'إداري', status: 'active' },
  { id: 'emp-22', name: 'ملك ناصر', phone: '', job_title: 'إداري', status: 'active' },
  { id: 'emp-23', name: 'حنين خميس', phone: '', job_title: 'إداري', status: 'active' },
  { id: 'emp-24', name: 'لارا هيثم', phone: '', job_title: 'إداري', status: 'active' },
];

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentTimeString(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.split(':');
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h * 60 + m;
}

export function calculateAttendanceStatus(timeStr: string, settings: SystemSettings): AttendanceStatus {
  const checkInMin = timeToMinutes(timeStr);
  const lateMin = timeToMinutes(settings.late_start_time);
  const severeLateMin = timeToMinutes(settings.severe_late_time);

  if (checkInMin >= severeLateMin) {
    return 'severe_late';
  } else if (checkInMin >= lateMin) {
    return 'late';
  } else {
    return 'present';
  }
}

export function formatArabicTime(timeStr?: string): string {
  if (!timeStr) return '--:--';
  const parts = timeStr.split(':');
  let h = parseInt(parts[0], 10);
  const m = parts[1] || '00';
  const ampm = h >= 12 ? 'م' : 'ص';
  h = h % 12;
  h = h ? h : 12;
  const formattedHour = String(h).padStart(2, '0');
  return `${formattedHour}:${m} ${ampm}`;
}

export class AttendanceStore {
  // --- LOCAL SYNCHRONOUS FALLBACKS ---
  static getEmployees(): Employee[] {
    if (typeof window === 'undefined') return INITIAL_EMPLOYEES;
    const data = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(INITIAL_EMPLOYEES));
      return INITIAL_EMPLOYEES;
    }
    try {
      return JSON.parse(data);
    } catch {
      return INITIAL_EMPLOYEES;
    }
  }

  static getAttendance(): AttendanceRecord[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static getAuditLogs(): AuditLog[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static getAdvances(): AdvanceRecord[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.ADVANCES);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static getSettings(): SystemSettings {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) return DEFAULT_SETTINGS;
    try {
      return JSON.parse(data);
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  // --- ASYNC API FETCHING FROM DIGITALOCEAN SERVER ---
  static async fetchEmployeesAsync(): Promise<Employee[]> {
    try {
      const res = await fetch('/api/employees');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(data));
          return data as Employee[];
        }
      }
    } catch (err) {
      console.error('Fetch employees error:', err);
    }
    return this.getEmployees();
  }

  static async fetchAttendanceAsync(): Promise<AttendanceRecord[]> {
    try {
      const res = await fetch('/api/attendance');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const formatted: AttendanceRecord[] = data.map((item: any) => ({
            ...item,
            date: item.date ? String(item.date).slice(0, 10) : getTodayDateString(),
            check_in_time: item.check_in_time ? String(item.check_in_time).slice(0, 5) : '09:00',
            original_check_in_time: item.original_check_in_time ? String(item.original_check_in_time).slice(0, 5) : String(item.check_in_time).slice(0, 5),
            check_out_time: item.check_out_time ? String(item.check_out_time).slice(0, 5) : undefined,
            original_check_out_time: item.original_check_out_time ? String(item.original_check_out_time).slice(0, 5) : undefined,
          }));
          localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(formatted));
          return formatted;
        }
      }
    } catch (err) {
      console.error('Fetch attendance error:', err);
    }
    return this.getAttendance();
  }

  static async fetchAuditLogsAsync(): Promise<AuditLog[]> {
    try {
      const res = await fetch('/api/audit-logs');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(data));
          return data as AuditLog[];
        }
      }
    } catch (err) {
      console.error('Fetch audit logs error:', err);
    }
    return this.getAuditLogs();
  }

  static async fetchSettingsAsync(): Promise<SystemSettings> {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data) {
          const fetched: SystemSettings = {
            work_start_time: data.work_start_time ? String(data.work_start_time).slice(0, 5) : '09:00',
            late_start_time: data.late_start_time ? String(data.late_start_time).slice(0, 5) : '10:00',
            severe_late_time: data.severe_late_time ? String(data.severe_late_time).slice(0, 5) : '11:00',
            last_purge_date: data.last_purge_date,
          };
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(fetched));
          return fetched;
        }
      }
    } catch (err) {
      console.error('Fetch settings error:', err);
    }
    return this.getSettings();
  }

  static async fetchAdvancesAsync(): Promise<AdvanceRecord[]> {
    try {
      const res = await fetch('/api/advances');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          localStorage.setItem(STORAGE_KEYS.ADVANCES, JSON.stringify(data));
          return data as AdvanceRecord[];
        }
      }
    } catch (err) {
      console.error('Fetch advances error:', err);
    }
    return this.getAdvances();
  }

  static async addAdvance(employeeId: string, amount: number, notes?: string): Promise<AdvanceRecord> {
    const advances = this.getAdvances();
    const now = new Date();
    const dateStr = getTodayDateString();
    const timeStr = getCurrentTimeString();

    const employees = this.getEmployees();
    const emp = employees.find((e) => e.id === employeeId);

    const newAdvance: AdvanceRecord = {
      id: `adv-${Date.now()}`,
      employee_id: employeeId,
      employee_name: emp ? emp.name : 'موظف',
      amount,
      date: dateStr,
      time: timeStr,
      notes: notes || '',
      created_at: now.toISOString(),
    };

    advances.push(newAdvance);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ADVANCES, JSON.stringify(advances));
    }

    try {
      const res = await fetch('/api/advances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: employeeId,
          amount,
          date: dateStr,
          time: timeStr,
          notes,
        }),
      });
      if (res.ok) {
        const cloudAdv = await res.json();
        return cloudAdv;
      }
    } catch (err) {
      console.error('Add advance error:', err);
    }

    return newAdvance;
  }

  static async deleteAdvance(id: string): Promise<void> {
    let advances = this.getAdvances();
    advances = advances.filter((a) => a.id !== id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ADVANCES, JSON.stringify(advances));
    }
    try {
      await fetch(`/api/advances/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Delete advance error:', err);
    }
  }

  // --- DEDUCTIONS (الخصومات المالية) ---
  static getDeductions(): DeductionRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DEDUCTIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static async fetchDeductionsAsync(): Promise<DeductionRecord[]> {
    try {
      const res = await fetch('/api/deductions');
      if (res.ok) {
        const data: DeductionRecord[] = await res.json();
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.DEDUCTIONS, JSON.stringify(data));
        }
        return data;
      }
    } catch (err) {
      console.error('Fetch deductions error:', err);
    }
    return this.getDeductions();
  }

  static async addDeduction(
    employeeId: string,
    amount?: number,
    days?: number,
    reason?: string
  ): Promise<DeductionRecord> {
    const deductions = this.getDeductions();
    const emps = this.getEmployees();
    const emp = emps.find((e) => e.id === employeeId);
    
    const now = new Date();
    const dateStr = getTodayDateString();
    const timeStr = getCurrentTimeString();

    const numAmount = amount || 0;
    const numDays = days || 0;

    const newDeduction: DeductionRecord = {
      id: `ded-${Date.now()}`,
      employee_id: employeeId,
      employee_name: emp ? emp.name : 'موظف',
      amount: numAmount,
      days: numDays,
      date: dateStr,
      time: timeStr,
      reason: reason || '',
      created_at: now.toISOString(),
    };

    deductions.push(newDeduction);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.DEDUCTIONS, JSON.stringify(deductions));
    }

    try {
      const res = await fetch('/api/deductions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: employeeId,
          amount: numAmount,
          days: numDays,
          date: dateStr,
          time: timeStr,
          reason,
        }),
      });
      if (res.ok) {
        const cloudDed = await res.json();
        return cloudDed;
      }
    } catch (err) {
      console.error('Add deduction error:', err);
    }

    return newDeduction;
  }

  static async deleteDeduction(id: string): Promise<void> {
    let deductions = this.getDeductions();
    deductions = deductions.filter((d) => d.id !== id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.DEDUCTIONS, JSON.stringify(deductions));
    }
    try {
      await fetch(`/api/deductions/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Delete deduction error:', err);
    }
  }

  static async purgeThreeMonthData(): Promise<boolean> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.ATTENDANCE);
      localStorage.removeItem(STORAGE_KEYS.ADVANCES);
      localStorage.removeItem(STORAGE_KEYS.DEDUCTIONS);
      localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
    }
    try {
      const res = await fetch('/api/purge-3months', { method: 'POST' });
      if (res.ok) {
        return true;
      }
    } catch (err) {
      console.error('Purge 3-month data error:', err);
    }
    return true;
  }

  // --- MUTATIONS VIA SERVER API ---
  static async saveSettings(newSettings: SystemSettings): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
    }
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
    } catch (err) {
      console.error('Save settings error:', err);
    }
  }

  static async saveEmployee(employee: Omit<Employee, 'id'> & { id?: string }): Promise<Employee> {
    const employees = this.getEmployees();
    let savedEmployee: Employee;

    if (employee.id) {
      const index = employees.findIndex((e) => e.id === employee.id);
      if (index !== -1) {
        employees[index] = { ...employees[index], ...employee } as Employee;
        savedEmployee = employees[index];
      } else {
        savedEmployee = { ...employee, id: `emp-${Date.now()}` } as Employee;
        employees.push(savedEmployee);
      }
    } else {
      savedEmployee = {
        ...employee,
        id: `emp-${Date.now()}`,
        created_at: new Date().toISOString(),
      } as Employee;
      employees.push(savedEmployee);
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
    }

    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(savedEmployee),
      });
      if (res.ok) {
        const cloudSaved = await res.json();
        return cloudSaved;
      }
    } catch (err) {
      console.error('Save employee error:', err);
    }

    return savedEmployee;
  }

  static async updateEmployeeSalary(employeeId: string, baseSalary: number): Promise<void> {
    const employees = this.getEmployees();
    const idx = employees.findIndex((e) => e.id === employeeId);
    if (idx !== -1) {
      employees[idx].base_salary = baseSalary;
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
      }
    }

    try {
      await fetch(`/api/employees/${employeeId}/salary`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base_salary: baseSalary }),
      });
    } catch (err) {
      console.error('Update employee salary error:', err);
    }
  }

  static async toggleEmployeeStatus(id: string): Promise<void> {
    const employees = this.getEmployees();
    const employee = employees.find((e) => e.id === id);
    if (employee) {
      employee.status = employee.status === 'active' ? 'inactive' : 'active';
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
      }
      try {
        await fetch(`/api/employees/${id}/toggle`, { method: 'PUT' });
      } catch (err) {
        console.error('Toggle employee status error:', err);
      }
    }
  }

  static async deleteEmployee(id: string): Promise<void> {
    let employees = this.getEmployees();
    employees = employees.filter((e) => e.id !== id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
    }
    try {
      await fetch(`/api/employees/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Delete employee error:', err);
    }
  }

  static async recordCheckIn(employeeId: string, date: string, customTime?: string): Promise<{ success: boolean; record?: AttendanceRecord; isDuplicate?: boolean; existingTime?: string }> {
    const allRecords = this.getAttendance();
    const existing = allRecords.find((r) => r.employee_id === employeeId && r.date === date);

    if (existing) {
      return {
        success: false,
        isDuplicate: true,
        record: existing,
        existingTime: existing.check_in_time,
      };
    }

    const checkInTime = customTime || getCurrentTimeString();
    const settings = this.getSettings();
    const status = calculateAttendanceStatus(checkInTime, settings);

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      employee_id: employeeId,
      date,
      check_in_time: checkInTime,
      original_check_in_time: checkInTime,
      status,
      edited: false,
      created_at: new Date().toISOString(),
    };

    allRecords.push(newRecord);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(allRecords));
    }

    try {
      const res = await fetch('/api/attendance/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRecord),
      });
      if (res.ok) {
        const result = await res.json();
        return result;
      }
    } catch (err) {
      console.error('Record checkin error:', err);
    }

    return { success: true, record: newRecord };
  }

  static async recordCheckOut(employeeId: string, date: string, customTime?: string): Promise<{ success: boolean; record?: AttendanceRecord; isDuplicate?: boolean; notCheckedIn?: boolean; existingTime?: string }> {
    const allRecords = this.getAttendance();
    const record = allRecords.find((r) => r.employee_id === employeeId && r.date === date);

    if (!record) {
      return { success: false, notCheckedIn: true };
    }

    if (record.check_out_time) {
      return {
        success: false,
        isDuplicate: true,
        record,
        existingTime: record.check_out_time,
      };
    }

    const checkOutTime = customTime || getCurrentTimeString();
    record.check_out_time = checkOutTime;
    record.original_check_out_time = record.original_check_out_time || checkOutTime;

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(allRecords));
    }

    try {
      const res = await fetch('/api/attendance/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: employeeId,
          date,
          check_out_time: checkOutTime,
        }),
      });
      if (res.ok) {
        const result = await res.json();
        return result;
      }
    } catch (err) {
      console.error('Record checkout error:', err);
    }

    return { success: true, record };
  }

  static async editAttendanceRecord(
    recordId: string,
    newTime: string,
    newStatus: AttendanceStatus,
    notes?: string,
    changedBy: string = 'الإدارة',
    newCheckOutTime?: string
  ): Promise<AttendanceRecord | null> {
    const allRecords = this.getAttendance();
    const record = allRecords.find((r) => r.id === recordId);
    if (!record) return null;

    const oldTime = record.check_in_time;
    const oldStatus = record.status;

    record.original_check_in_time = record.original_check_in_time || oldTime;
    record.check_in_time = newTime;
    if (newCheckOutTime !== undefined) {
      if (newCheckOutTime) {
        record.original_check_out_time = record.original_check_out_time || record.check_out_time || newCheckOutTime;
        record.check_out_time = newCheckOutTime;
      } else {
        record.check_out_time = undefined;
      }
    }
    record.status = newStatus;
    record.edited = true;
    record.edited_at = new Date().toISOString();
    if (notes) record.notes = notes;

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(allRecords));
    }

    try {
      const res = await fetch('/api/attendance/edit', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recordId, newTime, newCheckOutTime, newStatus, notes, changedBy }),
      });
      if (res.ok) {
        const updated = await res.json();
        return updated;
      }
    } catch (err) {
      console.error('Edit attendance error:', err);
    }

    return record;
  }

  static async upsertAttendance(
    employeeId: string,
    date: string,
    status: AttendanceStatus,
    checkInTime: string = '09:00',
    notes?: string
  ): Promise<AttendanceRecord> {
    const allRecords = this.getAttendance();
    let record = allRecords.find((r) => r.employee_id === employeeId && r.date === date);

    if (record) {
      record.status = status;
      record.check_in_time = checkInTime;
      record.notes = notes;
      record.edited = true;
      record.edited_at = new Date().toISOString();
    } else {
      record = {
        id: `att-${Date.now()}`,
        employee_id: employeeId,
        date,
        check_in_time: checkInTime,
        original_check_in_time: checkInTime,
        status,
        notes,
        created_at: new Date().toISOString(),
      };
      allRecords.push(record);
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(allRecords));
    }

    try {
      const res = await fetch('/api/attendance/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        const cloudRecord = await res.json();
        return cloudRecord;
      }
    } catch (err) {
      console.error('Upsert attendance error:', err);
    }

    return record;
  }
}
