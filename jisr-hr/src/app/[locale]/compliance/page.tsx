'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Calculator,
  Building2,
  Users,
  FileText,
  RefreshCw,
  TrendingUp,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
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
import { cn, formatCurrency, formatDate } from '@/lib/utils';

interface GovSync {
  id: string;
  platform: 'QIWA' | 'GOSI' | 'MUDAD' | 'MUQEEM';
  name: string;
  nameAr: string;
  description: string;
  lastSync: string;
  status: 'SUCCESS' | 'FAILED' | 'PARTIAL' | 'PENDING';
  recordsProcessed: number;
  recordsFailed: number;
}

const govSyncData: GovSync[] = [
  {
    id: '1',
    platform: 'QIWA',
    name: 'Qiwa - Contract Authentication',
    nameAr: 'قوى - توثيق العقود',
    description: 'Sync employment contracts with Ministry of HR',
    lastSync: '2024-11-01',
    status: 'SUCCESS',
    recordsProcessed: 12,
    recordsFailed: 0,
  },
  {
    id: '2',
    platform: 'GOSI',
    name: 'GOSI - Monthly Wage Sync',
    nameAr: 'التأمينات الاجتماعية - مزامنة الأجور',
    description: 'Submit monthly wage declarations',
    lastSync: '2024-11-15',
    status: 'SUCCESS',
    recordsProcessed: 12,
    recordsFailed: 0,
  },
  {
    id: '3',
    platform: 'MUDAD',
    name: 'Mudad - WPS Compliance',
    nameAr: 'مدد - الامتثال لحماية الأجور',
    description: 'Submit WPS payroll files for wage protection',
    lastSync: '2024-11-25',
    status: 'SUCCESS',
    recordsProcessed: 12,
    recordsFailed: 0,
  },
  {
    id: '4',
    platform: 'MUQEEM',
    name: 'Muqeem - Iqama/Visa Alerts',
    nameAr: 'مقيم - تنبيهات الإقامة والتأشيرات',
    description: 'Monitor expatriate residency and visa status',
    lastSync: '2024-11-28',
    status: 'PARTIAL',
    recordsProcessed: 10,
    recordsFailed: 2,
  },
];

interface EOSBResult {
  baseWage: number;
  totalServiceDays: number;
  totalServiceYears: number;
  firstFiveYearsDays: number;
  afterFiveYearsDays: number;
  firstFiveYearsAward: number;
  afterFiveYearsAward: number;
  totalGratuity: number;
  resignationReductionPercent: number;
  resignationReductionAmount: number;
  unusedLeaveDays: number;
  unusedLeaveEncashment: number;
  noticePeriodPay: number;
  otherDues: number;
  totalSettlement: number;
}

const mockEmployees = [
  { id: '1', name: 'Abdullah Al-Saud', nameAr: 'عبدالله آل سعود', number: 'EMP-001', basic: 45000, housing: 15000, transport: 5000, other: 10000, joinDate: '2010-01-15' },
  { id: '2', name: 'Fatima Al-Ghamdi', nameAr: 'فاطمة الغمدي', number: 'EMP-002', basic: 28000, housing: 10000, transport: 3000, other: 5000, joinDate: '2012-03-01' },
  { id: '6', name: 'Rajesh Kumar', nameAr: 'راجيش كومار', number: 'EMP-006', basic: 18000, housing: 5000, transport: 1500, other: 2000, joinDate: '2022-02-01' },
];

const terminationReasons = [
  { value: 'EMPLOYER_TERMINATION', label: 'Employer Termination (Art. 84)', labelAr: 'إنهاء من صاحب العمل (مادة 84)' },
  { value: 'CONTRACT_EXPIRY', label: 'Contract Expiry (Art. 84)', labelAr: 'انتهاء العقد (مادة 84)' },
  { value: 'RESIGNATION', label: 'Employee Resignation (Art. 85)', labelAr: 'استقالة الموظف (مادة 85)' },
  { value: 'FORCE_MAJEURE', label: 'Force Majeure (Art. 84)', labelAr: 'قوة قاهرة (مادة 84)' },
  { value: 'ARTICLE_80', label: 'Article 80 (Gross Misconduct)', labelAr: 'المادة 80 (سوء سلوك جسيم)' },
  { value: 'ARTICLE_81', label: 'Article 81 (Employer Breach)', labelAr: 'المادة 81 (إخلال صاحب العمل)' },
  { value: 'MUTUAL_AGREEMENT', label: 'Mutual Agreement', labelAr: 'اتفاق متبادل' },
  { value: 'RETIREMENT', label: 'Retirement', labelAr: 'تقاعد' },
  { value: 'DEATH', label: 'Death', labelAr: 'وفاة' },
];

export default function CompliancePage() {
  const t = useTranslations('compliance');
  const tc = useTranslations('common');

  const [activeTab, setActiveTab] = useState('sync');
  const [selectedEmployee, setSelectedEmployee] = useState(mockEmployees[0]);
  const [terminationReason, setTerminationReason] = useState('EMPLOYER_TERMINATION');
  const [terminationDate, setTerminationDate] = useState(new Date().toISOString().split('T')[0]);
  const [lastWorkingDate, setLastWorkingDate] = useState(new Date().toISOString().split('T')[0]);
  const [unusedLeaveDays, setUnusedLeaveDays] = useState(10);
  const [noticePeriodDays, setNoticePeriodDays] = useState(30);
  const [noticePeriodPaid, setNoticePeriodPaid] = useState(true);
  const [otherDues, setOtherDues] = useState(0);
  const [eosbResult, setEosbResult] = useState<EOSBResult | null>(null);

  const getStatusBadge = (status: GovSync['status']) => {
    const variants: Record<GovSync['status'], 'success' | 'warning' | 'error' | 'info'> = {
      SUCCESS: 'success',
      FAILED: 'error',
      PARTIAL: 'warning',
      PENDING: 'info',
    };
    const labels: Record<GovSync['status'], string> = {
      SUCCESS: 'Success',
      FAILED: 'Failed',
      PARTIAL: 'Partial',
      PENDING: 'Pending',
    };
    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  const calculateEOSB = () => {
    const emp = selectedEmployee;
    const baseWage = emp.basic + emp.housing + emp.transport + emp.other;
    const joinDate = new Date(emp.joinDate);
    const termDate = new Date(terminationDate);
    const totalServiceDays = Math.ceil((termDate.getTime() - joinDate.getTime()) / (1000 * 60 * 60 * 24));
    const totalServiceYears = totalServiceDays / 365;
    const fiveYearsInDays = 5 * 365;
    const firstFiveYearsDays = Math.min(totalServiceDays, fiveYearsInDays);
    const afterFiveYearsDays = Math.max(0, totalServiceDays - fiveYearsInDays);
    const dailyWage = baseWage / 30;
    const firstFiveYearsAward = (firstFiveYearsDays / 365) * 0.5 * baseWage;
    const afterFiveYearsAward = (afterFiveYearsDays / 365) * 1.0 * baseWage;
    const totalGratuity = firstFiveYearsAward + afterFiveYearsAward;

    let resignationReductionPercent = 0;
    if (terminationReason === 'RESIGNATION') {
      if (totalServiceYears < 2) resignationReductionPercent = 100;
      else if (totalServiceYears < 5) resignationReductionPercent = 66.67;
      else if (totalServiceYears < 10) resignationReductionPercent = 33.33;
      else resignationReductionPercent = 0;
    }
    const resignationReductionAmount = totalGratuity * (resignationReductionPercent / 100);
    const gratuityAfterReduction = totalGratuity - resignationReductionAmount;
    const unusedLeaveEncashment = unusedLeaveDays * dailyWage;
    const noticePeriodPay = noticePeriodPaid ? noticePeriodDays * dailyWage : 0;
    const totalSettlement = gratuityAfterReduction + unusedLeaveEncashment + noticePeriodPay + otherDues;

    setEosbResult({
      baseWage,
      totalServiceDays,
      totalServiceYears: Math.round(totalServiceYears * 100) / 100,
      firstFiveYearsDays,
      afterFiveYearsDays,
      firstFiveYearsAward: Math.round(firstFiveYearsAward * 100) / 100,
      afterFiveYearsAward: Math.round(afterFiveYearsAward * 100) / 100,
      totalGratuity: Math.round(totalGratuity * 100) / 100,
      resignationReductionPercent: Math.round(resignationReductionPercent * 100) / 100,
      resignationReductionAmount: Math.round(resignationReductionAmount * 100) / 100,
      unusedLeaveDays,
      unusedLeaveEncashment: Math.round(unusedLeaveEncashment * 100) / 100,
      noticePeriodPay: Math.round(noticePeriodPay * 100) / 100,
      otherDues,
      totalSettlement: Math.round(totalSettlement * 100) / 100,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-6">
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('sync')}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'sync'
                ? 'border-jisr-primary text-jisr-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            {t.governmentSync.title}
          </button>
          <button
            onClick={() => setActiveTab('eosb')}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'eosb'
                ? 'border-jisr-primary text-jisr-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            {t.eosb.title}
          </button>
        </div>

        {/* Government Sync Tab */}
        {activeTab === 'sync' && (
          <div className="space-y-6">
            <Card className="card-jisr">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  {t.governmentSync.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {govSyncData.map((sync) => (
                    <Card key={sync.id} className="card-jisr card-hover">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{sync.name}</h4>
                              {getStatusBadge(sync.status)}
                            </div>
                            <p className="text-sm text-muted-foreground">{sync.nameAr}</p>
                            <p className="text-xs text-muted-foreground mt-1">{sync.description}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Last Sync</p>
                            <p className="font-medium">{formatDate(sync.lastSync)}</p>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm">
                          <span className="text-muted-foreground">Processed: <span className="font-medium text-green-600">{sync.recordsProcessed}</span></span>
                          <span className="text-muted-foreground">Failed: <span className="font-medium text-red-600">{sync.recordsFailed}</span></span>
                        </div>
                        <Button className="w-full mt-3" variant="outline" size="sm" onClick={() => {}}>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          {t.governmentSync.syncNow}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Audit Log */}
            <Card className="card-jisr">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Recent Sync History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { platform: 'QIWA', operation: 'SYNC_CONTRACTS', status: 'SUCCESS', date: '2024-11-01', processed: 12, failed: 0 },
                    { platform: 'GOSI', operation: 'SYNC_WAGES', status: 'SUCCESS', date: '2024-11-15', processed: 12, failed: 0 },
                    { platform: 'MUDAD', operation: 'WPS_SUBMIT', status: 'SUCCESS', date: '2024-11-25', processed: 12, failed: 0 },
                    { platform: 'MUQEEM', operation: 'IQAMA_CHECK', status: 'PARTIAL', date: '2024-11-28', processed: 10, failed: 2 },
                  ].map((log, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <div className="flex items-center gap-3">
                        <Badge variant={log.status === 'SUCCESS' ? 'success' : 'warning'}>{log.platform}</Badge>
                        <span className="text-sm">{log.operation}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{formatDate(log.date)}</span>
                        <span>Processed: {log.processed}</span>
                        <span className="text-red-600">Failed: {log.failed}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* EOSB Calculator Tab */}
        {activeTab === 'eosb' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card className="card-jisr">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    {t.eosb.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4">{t.eosb.selectEmployee}</h4>
                    <Select value={selectedEmployee.id} onValueChange={(v) => setSelectedEmployee(mockEmployees.find(e => e.id === v) || mockEmployees[0])}>
                      <SelectTrigger className="w-full max-w-md"><SelectValue placeholder={t.eosb.selectEmployee} /></SelectTrigger>
                      <SelectContent>
                        {mockEmployees.map((emp) => (
                          <SelectItem key={emp.id} value={emp.id}>
                            {emp.name} / {emp.nameAr} ({emp.number})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Select value={terminationReason} onValueChange={setTerminationReason}>
                      <SelectTrigger><SelectValue placeholder={t.eosb.terminationReason} /></SelectTrigger>
                      <SelectContent>
                        {terminationReasons.map((r) => (
                          <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input label={t.eosb.terminationDate} type="date" value={terminationDate} onChange={(e) => setTerminationDate(e.target.value)} />
                    <Input label={t.eosb.lastWorkingDate} type="date" value={lastWorkingDate} onChange={(e) => setLastWorkingDate(e.target.value)} />
                    <Input label={t.eosb.results.unusedLeaveEncashment.replace('Encashment', 'Days')} type="number" value={unusedLeaveDays} onChange={(e) => setUnusedLeaveDays(parseInt(e.target.value) || 0)} />
                    <Input label="Notice Period (Days)" type="number" value={noticePeriodDays} onChange={(e) => setNoticePeriodDays(parseInt(e.target.value) || 0)} />
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="noticePaid" checked={noticePeriodPaid} onChange={(e) => setNoticePeriodPaid(e.target.checked)} className="h-4 w-4" />
                      <label htmlFor="noticePaid" className="text-sm">Notice Period Paid</label>
                    </div>
                    <Input label={t.eosb.results.otherDues} type="number" value={otherDues} onChange={(e) => setOtherDues(parseFloat(e.target.value) || 0)} step="100" />
                  </div>

                  <Button onClick={calculateEOSB} className="w-full max-w-md">
                    <Calculator className="mr-2 h-4 w-4" />
                    {t.eosb.calculate}
                  </Button>
                </CardContent>
              </Card>

              {/* Results */}
              {eosbResult && (
                <Card className="card-jisr">
                  <CardHeader>
                    <CardTitle>{t.eosb.title} - Results</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <p className="text-sm text-muted-foreground">{t.eosb.results.baseWage}</p>
                        <p className="text-2xl font-bold">{formatCurrency(eosbResult.baseWage)}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <p className="text-sm text-muted-foreground">{t.eosb.results.totalService}</p>
                        <p className="text-2xl font-bold">{eosbResult.totalServiceYears} years ({eosbResult.totalServiceDays} days)</p>
                      </div>
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <p className="text-sm text-muted-foreground">{t.eosb.results.first5Years}</p>
                        <p className="text-2xl font-bold">{formatCurrency(eosbResult.firstFiveYearsAward)}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                        <p className="text-sm text-muted-foreground">{t.eosb.results.after5Years}</p>
                        <p className="text-2xl font-bold">{formatCurrency(eosbResult.afterFiveYearsAward)}</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div className="grid gap-4 md:grid-cols-4">
                        <div>
                          <p className="text-sm text-muted-foreground">{t.eosb.results.totalGratuity}</p>
                          <p className="text-xl font-bold">{formatCurrency(eosbResult.totalGratuity)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t.eosb.results.resignationReduction}</p>
                          <p className="text-xl font-bold text-red-600">-{formatCurrency(eosbResult.resignationReductionAmount)} ({eosbResult.resignationReductionPercent}%)</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t.eosb.results.unusedLeaveEncashment}</p>
                          <p className="text-xl font-bold text-green-600">{formatCurrency(eosbResult.unusedLeaveEncashment)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t.eosb.results.noticePeriodPay}</p>
                          <p className="text-xl font-bold text-blue-600">{formatCurrency(eosbResult.noticePeriodPay)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-xl bg-jisr-primary text-white text-center">
                      <p className="text-sm opacity-80">{t.eosb.results.totalSettlement}</p>
                      <p className="text-4xl font-bold">{formatCurrency(eosbResult.totalSettlement)}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Employee Info Sidebar */}
            <div className="space-y-6">
              <Card className="card-jisr">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Employee Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-jisr-primary/10 flex items-center justify-center">
                      <span className="text-xl font-bold text-jisr-primary">{selectedEmployee.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium">{selectedEmployee.name}</p>
                      <p className="text-sm text-muted-foreground">{selectedEmployee.nameAr}</p>
                      <p className="text-xs text-muted-foreground">{selectedEmployee.number}</p>
                    </div>
                  </div>
                  <div className="space-y-2 pt-3 border-t">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Basic Salary</span>
                      <span className="font-medium">{formatCurrency(selectedEmployee.basic)}</span>
                      <span className="text-muted-foreground">Housing</span>
                      <span className="font-medium">{formatCurrency(selectedEmployee.housing)}</span>
                      <span className="text-muted-foreground">Transport</span>
                      <span className="font-medium">{formatCurrency(selectedEmployee.transport)}</span>
                      <span className="text-muted-foreground">Other</span>
                      <span className="font-medium">{formatCurrency(selectedEmployee.other)}</span>
                      <span className="text-muted-foreground">Base Wage</span>
                      <span className="font-medium text-jisr-primary">{formatCurrency(selectedEmployee.basic + selectedEmployee.housing + selectedEmployee.transport + selectedEmployee.other)}</span>
                      <span className="text-muted-foreground">Join Date</span>
                      <span className="font-medium">{formatDate(selectedEmployee.joinDate)}</span>
                    </div>
                  </div>
                </CardContent              </Card>

              <Card className="card-jisr">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Saudi Labor Law Reference
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <p className="font-medium">Article 84 - Employer Termination</p>
                    <p className="text-muted-foreground text-xs mt-1">First 5 years: 0.5 month/year | After 5 years: 1 month/year</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <p className="font-medium">Article 85 - Resignation</p>
                    <p className="text-muted-foreground text-xs mt-1">&lt;2 yrs: 0% | 2-5 yrs: 33.33% | 5-10 yrs: 66.67% | ≥10 yrs: 100%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <p className="font-medium">Base Wage Components</p>
                    <p className="text-muted-foreground text-xs mt-1">Basic + Housing + Transport + Fixed Allowances</p>
                  </div>
                </CardContent              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}