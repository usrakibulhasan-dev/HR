'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Plus,
  Calendar,
  Clock,
  UserCheck,
  UserX,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn, formatDate } from '@/lib/utils';

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNameAr: string;
  employeeNumber: string;
  leaveType: 'ANNUAL' | 'SICK' | 'HAJJ' | 'MARRIAGE' | 'PATERNITY' | 'BEREAVEMENT' | 'MATERNITY' | 'UNPAID' | 'EMERGENCY';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  appliedDate: string;
}

interface LeaveBalance {
  leaveType: 'ANNUAL' | 'SICK' | 'HAJJ' | 'MARRIAGE' | 'PATERNITY' | 'BEREAVEMENT' | 'MATERNITY' | 'UNPAID' | 'EMERGENCY';
  entitled: number;
  used: number;
  carriedForward: number;
  balance: number;
}

const mockLeaveRequests: LeaveRequest[] = [
  {
    id: '1',
    employeeId: '5',
    employeeName: 'Khalid Al-Mutairi',
    employeeNameAr: 'خالد المطيري',
    employeeNumber: 'EMP-005',
    leaveType: 'ANNUAL',
    startDate: '2024-12-15',
    endDate: '2024-12-19',
    totalDays: 5,
    reason: 'Family vacation',
    status: 'APPROVED',
    appliedDate: '2024-11-20',
  },
  {
    id: '2',
    employeeId: '7',
    employeeName: 'Ahmed Hassan',
    employeeNameAr: 'أحمد حسن',
    employeeNumber: 'EMP-007',
    leaveType: 'SICK',
    startDate: '2024-11-28',
    endDate: '2024-11-30',
    totalDays: 3,
    reason: 'Flu and fever',
    status: 'APPROVED',
    appliedDate: '2024-11-27',
  },
  {
    id: '3',
    employeeId: '11',
    employeeName: 'Aisha Al-Harbi',
    employeeNameAr: 'عائشة الحربي',
    employeeNumber: 'EMP-011',
    leaveType: 'ANNUAL',
    startDate: '2025-01-10',
    endDate: '2025-01-14',
    totalDays: 5,
    reason: 'Personal matters',
    status: 'PENDING',
    appliedDate: '2024-11-28',
  },
  {
    id: '4',
    employeeId: '1',
    employeeName: 'Abdullah Al-Saud',
    employeeNameAr: 'عبدالله آل سعود',
    employeeNumber: 'EMP-001',
    leaveType: 'HAJJ',
    startDate: '2024-06-10',
    endDate: '2024-06-24',
    totalDays: 15,
    reason: 'Hajj pilgrimage',
    status: 'APPROVED',
    appliedDate: '2024-05-01',
  },
  {
    id: '5',
    employeeId: '2',
    employeeName: 'Fatima Al-Ghamdi',
    employeeNameAr: 'فاطمة الغمدي',
    employeeNumber: 'EMP-002',
    leaveType: 'MATERNITY',
    startDate: '2025-03-01',
    endDate: '2025-05-10',
    totalDays: 70,
    reason: 'Maternity leave',
    status: 'PENDING',
    appliedDate: '2024-11-15',
  },
];

const mockLeaveBalances: LeaveBalance[] = [
  { leaveType: 'ANNUAL', entitled: 30, used: 10, carriedForward: 5, balance: 25 },
  { leaveType: 'SICK', entitled: 120, used: 3, carriedForward: 0, balance: 117 },
  { leaveType: 'HAJJ', entitled: 15, used: 0, carriedForward: 0, balance: 15 },
  { leaveType: 'MARRIAGE', entitled: 5, used: 0, carriedForward: 0, balance: 5 },
  { leaveType: 'PATERNITY', entitled: 3, used: 0, carriedForward: 0, balance: 3 },
  { leaveType: 'BEREAVEMENT', entitled: 5, used: 0, carriedForward: 0, balance: 5 },
  { leaveType: 'MATERNITY', entitled: 70, used: 0, carriedForward: 0, balance: 70 },
  { leaveType: 'UNPAID', entitled: 0, used: 0, carriedForward: 0, balance: 0 },
  { leaveType: 'EMERGENCY', entitled: 0, used: 0, carriedForward: 0, balance: 0 },
];

const leaveTypes = [
  { value: 'ANNUAL', label: 'Annual Leave', labelAr: 'إجازة سنوية' },
  { value: 'SICK', label: 'Sick Leave', labelAr: 'إجازة مرضية' },
  { value: 'HAJJ', label: 'Hajj Leave', labelAr: 'إجازة حج' },
  { value: 'MARRIAGE', label: 'Marriage Leave', labelAr: 'إجازة زواج' },
  { value: 'PATERNITY', label: 'Paternity Leave', labelAr: 'إجازة أبوة' },
  { value: 'BEREAVEMENT', label: 'Bereavement Leave', labelAr: 'إجازة وفاة قريب' },
  { value: 'MATERNITY', label: 'Maternity Leave', labelAr: 'إجازة أمومة' },
  { value: 'UNPAID', label: 'Unpaid Leave', labelAr: 'إجازة بدون راتب' },
  { value: 'EMERGENCY', label: 'Emergency Leave', labelAr: 'إجازة طارئة' },
];

export default function LeavesPage() {
  const t = useTranslations('leaves');
  const tc = useTranslations('common');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<LeaveRequest | null>(null);
  const [formData, setFormData] = useState({
    leaveType: 'ANNUAL',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const getStatusBadge = (status: LeaveRequest['status']) => {
    const variants: Record<LeaveRequest['status'], 'success' | 'warning' | 'error' | 'info' | 'default'> = {
      PENDING: 'warning',
      APPROVED: 'success',
      REJECTED: 'error',
      CANCELLED: 'default',
    };
    return <Badge variant={variants[status]}>{t.statuses[status.toLowerCase()]}</Badge>;
  };

  const getLeaveTypeLabel = (type: LeaveRequest['leaveType']) => {
    const found = leaveTypes.find(lt => lt.value === type);
    return found ? found.label : type;
  };

  const handleSubmit = () => {
    // In real app, submit to API
    setDialogOpen(false);
    setEditingRequest(null);
    setFormData({ leaveType: 'ANNUAL', startDate: '', endDate: '', reason: '' });
  };

  const handleApprove = (id: string) => {
    // In real app, call API
    console.log('Approve:', id);
  };

  const handleReject = (id: string) => {
    // In real app, call API
    console.log('Reject:', id);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>
        <Button onClick={() => { setEditingRequest(null); setDialogOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" />
          {t.requestLeave}
        </Button>
      </div>

      {/* Leave Balances */}
      <Card className="card-jisr">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Your Leave Balances (2024)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {mockLeaveBalances.map((balance) => {
              const leaveTypeInfo = leaveTypes.find(lt => lt.value === balance.leaveType);
              const percentage = balance.entitled > 0 ? (balance.used / balance.entitled) * 100 : 0;
              return (
                <div key={balance.leaveType} className="p-4 rounded-lg border bg-slate-50 dark:bg-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{leaveTypeInfo?.label}</h4>
                    <Badge variant={balance.balance > 10 ? 'success' : balance.balance > 0 ? 'warning' : 'error'}>
                      {balance.balance} {t.days}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t.entitled}</span>
                      <span>{balance.entitled} {t.days}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t.used}</span>
                      <span>{balance.used} {t.days}</span>
                    </div>
                    {balance.carriedForward > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t.carriedForward}</span>
                        <span>{balance.carriedForward} {t.days}</span>
                      </div>
                    )}
                  </div>
                  <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-jisr-primary transition-all"
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Leave Policies Info */}
      <Card className="card-jisr">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Saudi Labor Law Leave Policies
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 text-sm">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <p className="font-medium">{t.types.annual}</p>
              <p className="text-muted-foreground">{t.policies.annualLessThan5}</p>
              <p className="text-muted-foreground">{t.policies.annual5OrMore}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <p className="font-medium">{t.types.sick}</p>
              <p className="text-muted-foreground">{t.policies.sickFullPay}</p>
              <p className="text-muted-foreground">{t.policies.sickHalfPay}</p>
              <p className="text-muted-foreground">{t.policies.sickUnpaid}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <p className="font-medium">{t.types.hajj}</p>
              <p className="text-muted-foreground">{t.policies.hajjDays}</p>
              <p className="font-medium">{t.types.marriage}</p>
              <p className="text-muted-foreground">{t.policies.marriageDays}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
              <p className="font-medium">{t.types.paternity}</p>
              <p className="text-muted-foreground">{t.policies.paternityDays}</p>
              <p className="font-medium">{t.types.bereavement}</p>
              <p className="text-muted-foreground">{t.policies.bereavementDays}</p>
              <p className="font-medium">{t.types.maternity}</p>
              <p className="text-muted-foreground">{t.policies.maternityWeeks}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leave Requests Table */}
      <Card className="card-jisr">
        <CardHeader>
          <CardTitle>{t.title} Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tc('name')}</TableHead>
                  <TableHead>{t.leaveType}</TableHead>
                  <TableHead>{t.startDate}</TableHead>
                  <TableHead>{t.endDate}</TableHead>
                  <TableHead>{t.totalDays}</TableHead>
                  <TableHead>{t.reason}</TableHead>
                  <TableHead>{tc('status')}</TableHead>
                  <TableHead>{tc('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockLeaveRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <p className="font-medium">{request.employeeName}</p>
                      <p className="text-xs text-muted-foreground">{request.employeeNumber} • {request.employeeNameAr}</p>
                    </TableCell>
                    <TableCell>{getLeaveTypeLabel(request.leaveType)}</TableCell>
                    <TableCell>{formatDate(request.startDate)}</TableCell>
                    <TableCell>{formatDate(request.endDate)}</TableCell>
                    <TableCell>{request.totalDays} {t.days}</TableCell>
                    <TableCell className="max-w-xs truncate">{request.reason}</TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell>
                      {request.status === 'PENDING' && (
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="success" onClick={() => handleApprove(request.id)}>
                            <UserCheck className="mr-1 h-3 w-3" /> {t.approval.approve}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleReject(request.id)}>
                            <UserX className="mr-1 h-3 w-3" /> {t.approval.reject}
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Request Leave Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingRequest ? 'Edit Leave Request' : t.requestLeave}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Select value={formData.leaveType} onValueChange={(v) => setFormData({ ...formData, leaveType: v as any })}>
              <SelectTrigger><SelectValue placeholder={t.leaveType} /></SelectTrigger>
              <SelectContent>
                {leaveTypes.map((lt) => (
                  <SelectItem key={lt.value} value={lt.value}>{lt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="grid gap-4 md:grid-cols-2">
              <Input label={t.startDate} type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
              <Input label={t.endDate} type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} />
            </div>
            <Textarea label={t.reason} value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} placeholder="Reason for leave..." rows={3} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{tc('cancel')}</Button>
            <Button onClick={handleSubmit}>{tc('submit')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}