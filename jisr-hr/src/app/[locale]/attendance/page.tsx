'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MapPin,
  Sun,
  Moon,
  Plus,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn, formatDate } from '@/lib/utils';

interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNameAr: string;
  employeeNumber: string;
  department: string;
  shift: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  overtimeHours: number;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'ON_LEAVE' | 'HOLIDAY';
}

const mockAttendance: AttendanceRecord[] = [
  {
    id: '1',
    employeeId: '1',
    employeeName: 'Abdullah Al-Saud',
    employeeNameAr: 'عبدالله آل سعود',
    employeeNumber: 'EMP-001',
    department: 'Executive Management',
    shift: 'Morning Shift',
    date: '2024-11-28',
    checkInTime: '08:00',
    checkOutTime: '17:15',
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    overtimeHours: 0.25,
    status: 'PRESENT',
  },
  {
    id: '2',
    employeeId: '2',
    employeeName: 'Fatima Al-Ghamdi',
    employeeNameAr: 'فاطمة الغمدي',
    employeeNumber: 'EMP-002',
    department: 'Human Resources',
    shift: 'Morning Shift',
    date: '2024-11-28',
    checkInTime: '08:15',
    checkOutTime: '17:00',
    lateMinutes: 15,
    earlyLeaveMinutes: 0,
    overtimeHours: 0,
    status: 'LATE',
  },
  {
    id: '3',
    employeeId: '6',
    employeeName: 'Rajesh Kumar',
    employeeNameAr: 'راجيش كومار',
    employeeNumber: 'EMP-006',
    department: 'Production',
    shift: 'Factory Shift A',
    date: '2024-11-28',
    checkInTime: '06:00',
    checkOutTime: '14:30',
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    overtimeHours: 0.5,
    status: 'PRESENT',
  },
  {
    id: '4',
    employeeId: '7',
    employeeName: 'Ahmed Hassan',
    employeeNameAr: 'أحمد حسن',
    employeeNumber: 'EMP-007',
    department: 'Quality Assurance',
    shift: 'Factory Shift A',
    date: '2024-11-28',
    checkInTime: undefined,
    checkOutTime: undefined,
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    overtimeHours: 0,
    status: 'ON_LEAVE',
  },
  {
    id: '5',
    employeeId: '12',
    employeeName: 'Abdul Rahman',
    employeeNameAr: 'عبدالرحمن',
    employeeNumber: 'EMP-012',
    department: 'Production',
    shift: 'Factory Shift C',
    date: '2024-11-28',
    checkInTime: '22:00',
    checkOutTime: '06:30',
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    overtimeHours: 0.5,
    status: 'PRESENT',
  },
];

const shifts = [
  { id: '1', name: 'Morning Shift', nameAr: 'وردية صباحية', code: 'MORNING', startTime: '08:00', endTime: '17:00', breakDuration: 60, workingDays: [1,2,3,4,5], isRamadan: false },
  { id: '2', name: 'Morning Shift (Ramadan)', nameAr: 'وردية صباحية (رمضان)', code: 'MORNING-RAM', startTime: '09:00', endTime: '15:00', breakDuration: 30, workingDays: [1,2,3,4,5], isRamadan: true },
  { id: '3', name: 'Factory Shift A', nameAr: 'وردية مصنع أ', code: 'FACT-A', startTime: '06:00', endTime: '14:00', breakDuration: 45, workingDays: [1,2,3,4,5,6], isRamadan: false },
  { id: '4', name: 'Factory Shift B', nameAr: 'وردية مصنع ب', code: 'FACT-B', startTime: '14:00', endTime: '22:00', breakDuration: 45, workingDays: [1,2,3,4,5,6], isRamadan: false },
  { id: '5', name: 'Factory Shift C (Night)', nameAr: 'وردية مصنع ج (ليلية)', code: 'FACT-C', startTime: '22:00', endTime: '06:00', breakDuration: 45, workingDays: [1,2,3,4,5,6], isRamadan: false },
];

export default function AttendancePage() {
  const t = useTranslations('attendance');
  const tc = useTranslations('common');

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [ramadanMode, setRamadanMode] = useState(false);
  const [clockInStatus, setClockInStatus] = useState<'in' | 'out' | 'break' | 'idle'>('idle');

  const todayRecords = mockAttendance.filter(r => r.date === selectedDate);
  const presentCount = todayRecords.filter(r => r.status === 'PRESENT').length;
  const lateCount = todayRecords.filter(r => r.status === 'LATE').length;
  const absentCount = todayRecords.filter(r => r.status === 'ABSENT').length;
  const onLeaveCount = todayRecords.filter(r => r.status === 'ON_LEAVE').length;

  const getStatusBadge = (status: AttendanceRecord['status']) => {
    const variants: Record<AttendanceRecord['status'], 'success' | 'warning' | 'error' | 'info' | 'default'> = {
      PRESENT: 'success',
      ABSENT: 'error',
      LATE: 'warning',
      HALF_DAY: 'info',
      ON_LEAVE: 'info',
      HOLIDAY: 'default',
    };
    const labels: Record<AttendanceRecord['status'], string> = {
      PRESENT: t.statuses.present,
      ABSENT: t.statuses.absent,
      LATE: t.statuses.late,
      HALF_DAY: t.statuses.halfDay,
      ON_LEAVE: t.statuses.onLeave,
      HOLIDAY: t.statuses.holiday,
    };
    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm"><Plus className="mr-2 h-4 w-4" />{t.shifts.addShift}</Button>
          <Button size="sm" onClick={() => setRamadanMode(!ramadanMode)} variant={ramadanMode ? 'default' : 'outline'}>
            <Moon className="mr-2 h-4 w-4" />
            {t.shifts.ramadanHours}
          </Button>
        </div>
      </div>

      {/* Clock In Widget */}
      <Card className="card-jisr">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {t.clockIn}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center p-6 rounded-xl bg-slate-50 dark:bg-slate-800">
              <div className="text-4xl font-bold text-jisr-primary">08:30</div>
              <div className="text-sm text-muted-foreground">Current Time</div>
            </div>
            <div className="text-center p-6 rounded-xl bg-slate-50 dark:bg-slate-800">
              <div className="text-3xl font-bold text-green-600">7h 30m</div>
              <div className="text-sm text-muted-foreground">{t.workedHours}</div>
            </div>
            <div className="text-center p-6 rounded-xl bg-slate-50 dark:bg-slate-800">
              <div className="text-3xl font-bold">
                <Badge variant="success" className="text-lg px-3 py-1">{clockInStatus === 'in' ? 'Clocked In' : 'Not Clocked In'}</Badge>
              </div>
              <div className="text-sm text-muted-foreground">{t.shiftStatus}</div>
            </div>
            <div className="text-center p-6 rounded-xl bg-slate-50 dark:bg-slate-800">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>Riyadh HQ - Building A</span>
              </div>
              <div className="text-sm text-muted-foreground">{t.gpsLocation}</div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 mt-6">
            <Button size="lg" className="w-32" variant={clockInStatus === 'in' ? 'secondary' : 'success'} onClick={() => setClockInStatus('in')}>
              <CheckCircle className="mr-2 h-5 w-5" /> {t.checkIn}
            </Button>
            <Button size="lg" className="w-32" variant="outline" onClick={() => setClockInStatus('break')}>
              <Clock className="mr-2 h-5 w-5" /> {t.breakStart}
            </Button>
            <Button size="lg" className="w-32" variant="outline" onClick={() => setClockInStatus('break')}>
              <Sun className="mr-2 h-5 w-5" /> {t.breakEnd}
            </Button>
            <Button size="lg" className="w-32" variant={clockInStatus === 'in' ? 'destructive' : 'outline'} onClick={() => setClockInStatus('out')} disabled={clockInStatus !== 'in'}>
              <XCircle className="mr-2 h-5 w-5" /> {t.checkOut}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Date Selector & Shift Management */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="card-jisr lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t.logs.title} - {formatDate(selectedDate)}</CardTitle>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-auto" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.logs.employee}</TableHead>
                    <TableHead>{t.logs.checkInTime}</TableHead>
                    <TableHead>{t.logs.checkOutTime}</TableHead>
                    <TableHead>{t.logs.lateMinutes}</TableHead>
                    <TableHead>{t.logs.earlyLeaveMinutes}</TableHead>
                    <TableHead>{t.logs.overtimeHours}</TableHead>
                    <TableHead>{t.logs.status}</TableHead>
                    <TableHead>{tc('actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {todayRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <p className="font-medium">{record.employeeName}</p>
                        <p className="text-xs text-muted-foreground">{record.employeeNumber} • {record.department}</p>
                      </TableCell>
                      <TableCell>{record.checkInTime || '-'}</TableCell>
                      <TableCell>{record.checkOutTime || '-'}</TableCell>
                      <TableCell className={record.lateMinutes > 0 ? 'text-amber-600 font-medium' : ''}>
                        {record.lateMinutes > 0 ? `${record.lateMinutes} min` : '-'}
                      </TableCell>
                      <TableCell className={record.earlyLeaveMinutes > 0 ? 'text-amber-600 font-medium' : ''}>
                        {record.earlyLeaveMinutes > 0 ? `${record.earlyLeaveMinutes} min` : '-'}
                      </TableCell>
                      <TableCell className={record.overtimeHours > 0 ? 'text-green-600 font-medium' : ''}>
                        {record.overtimeHours > 0 ? `${record.overtimeHours}h` : '-'}
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell>
                        {record.overtimeHours > 0 && record.status !== 'ON_LEAVE' && (
                          <Button variant="outline" size="sm" className="text-green-600 hover:bg-green-50">
                            <AlertCircle className="mr-1 h-3 w-3" /> {t.logs.approveOvertime}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Shift Management */}
        <Card className="card-jisr">
          <CardHeader>
            <CardTitle>{t.shifts.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {shifts.map((shift) => (
              <div
                key={shift.id}
                className={cn(
                  'p-3 rounded-lg border transition-colors',
                  ramadanMode && shift.isRamadan ? 'bg-jisr-primary/5 border-jisr-primary' : 'bg-slate-50 dark:bg-slate-800'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{shift.name} {ramadanMode && shift.isRamadan ? '(Active)' : ''}</p>
                    <p className="text-xs text-muted-foreground">{shift.nameAr}</p>
                  </div>
                  {ramadanMode && shift.isRamadan && <Badge variant="success" className="text-xs">{t.shifts.ramadanShift}</Badge>}
                </div>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span>{shift.startTime} - {shift.endTime}</span>
                  <span>Break: {shift.breakDuration}min</span>
                  <span>Days: {shift.workingDays.length}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-jisr">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t.statuses.present}</p>
                <p className="text-3xl font-bold text-green-600">{presentCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="card-jisr">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t.statuses.late}</p>
                <p className="text-3xl font-bold text-amber-600">{lateCount}</p>
              </div>
              <Clock className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="card-jisr">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t.statuses.absent}</p>
                <p className="text-3xl font-bold text-red-600">{absentCount}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="card-jisr">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t.statuses.onLeave}</p>
                <p className="text-3xl font-bold text-blue-600">{onLeaveCount}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}