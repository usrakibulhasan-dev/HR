'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Calculator,
  CheckCircle,
  Lock,
  Unlock,
  DollarSign,
  Download,
  FileText,
  Plus,
  Minus,
  Eye,
  Edit,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn, formatCurrency } from '@/lib/utils';

interface PayrollItem {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  department: string;
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowances: number;
  overtimePay: number;
  bonus: number;
  commission: number;
  totalEarnings: number;
  employeeGosi: number;
  unpaidLeaveDeduction: number;
  lateDeduction: number;
  loanDeduction: number;
  advanceDeduction: number;
  otherDeductions: number;
  totalDeductions: number;
  employerGosi: number;
  netSalary: number;
  workingDays: number;
  actualWorkingDays: number;
  overtimeHours: number;
}

const mockPayrollData: PayrollItem[] = [
  {
    id: '1',
    employeeId: '1',
    employeeName: 'Abdullah Al-Saud',
    employeeNumber: 'EMP-001',
    department: 'Executive Management',
    basicSalary: 45000,
    housingAllowance: 15000,
    transportAllowance: 5000,
    otherAllowances: 10000,
    overtimePay: 0,
    bonus: 5000,
    commission: 0,
    totalEarnings: 80000,
    employeeGosi: 4387.50,
    unpaidLeaveDeduction: 0,
    lateDeduction: 0,
    loanDeduction: 0,
    advanceDeduction: 0,
    otherDeductions: 0,
    totalDeductions: 4387.50,
    employerGosi: 5287.50,
    netSalary: 75612.50,
    workingDays: 22,
    actualWorkingDays: 22,
    overtimeHours: 0,
  },
  {
    id: '2',
    employeeId: '2',
    employeeName: 'Fatima Al-Ghamdi',
    employeeNumber: 'EMP-002',
    department: 'Human Resources',
    basicSalary: 28000,
    housingAllowance: 10000,
    transportAllowance: 3000,
    otherAllowances: 5000,
    overtimePay: 0,
    bonus: 2000,
    commission: 0,
    totalEarnings: 48000,
    employeeGosi: 3705.00,
    unpaidLeaveDeduction: 0,
    lateDeduction: 0,
    loanDeduction: 0,
    advanceDeduction: 0,
    otherDeductions: 0,
    totalDeductions: 3705.00,
    employerGosi: 4465.00,
    netSalary: 44295.00,
    workingDays: 22,
    actualWorkingDays: 22,
    overtimeHours: 0,
  },
  {
    id: '3',
    employeeId: '6',
    employeeName: 'Rajesh Kumar',
    employeeNumber: 'EMP-006',
    department: 'Production',
    basicSalary: 18000,
    housingAllowance: 5000,
    transportAllowance: 1500,
    otherAllowances: 2000,
    overtimePay: 1200,
    bonus: 0,
    commission: 0,
    totalEarnings: 27700,
    employeeGosi: 0,
    unpaidLeaveDeduction: 0,
    lateDeduction: 0,
    loanDeduction: 500,
    advanceDeduction: 0,
    otherDeductions: 0,
    totalDeductions: 500,
    employerGosi: 460.00,
    netSalary: 27200.00,
    workingDays: 26,
    actualWorkingDays: 25,
    overtimeHours: 10,
  },
];

const payrollRuns = [
  { id: '1', month: 11, year: 2024, status: 'CALCULATED', totalGross: 298000, totalNet: 275000 },
  { id: '2', month: 10, year: 2024, status: 'PAID', totalGross: 301000, totalNet: 278000 },
  { id: '3', month: 9, year: 2024, status: 'PAID', totalGross: 295000, totalNet: 272000 },
];

export default function PayrollPage() {
  const t = useTranslations('payroll');
  const tc = useTranslations('common');

  const [activeTab, setActiveTab] = useState('run');
  const [selectedMonth, setSelectedMonth] = useState(11);
  const [selectedYear, setSelectedYear] = useState(2024);
  const [selectedBranch, setSelectedBranch] = useState('branch-riyadh-hq');
  const [payrollStatus, setPayrollStatus] = useState<'DRAFT' | 'CALCULATED' | 'APPROVED' | 'LOCKED' | 'PAID'>('CALCULATED');

  const branches = [
    { id: 'branch-riyadh-hq', name: 'Riyadh Headquarters' },
    { id: 'branch-jeddah-plant', name: 'Jeddah Manufacturing Plant' },
    { id: 'branch-dammam-branch', name: 'Dammam Sales Branch' },
  ];

  const currentRun = payrollRuns.find(r => r.month === selectedMonth && r.year === selectedYear);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'info' | 'default'> = {
      DRAFT: 'default',
      CALCULATED: 'info',
      APPROVED: 'success',
      LOCKED: 'warning',
      PAID: 'success',
    };
    return <Badge variant={variants[status] || 'default'}>{t.statuses[status.toLowerCase() as keyof typeof t.statuses] || status}</Badge>;
  };

  const calculateTotals = () => {
    const totals = mockPayrollData.reduce((acc, item) => ({
      gross: acc.gross + item.totalEarnings,
      net: acc.net + item.netSalary,
      employerGosi: acc.employerGosi + item.employerGosi,
      employeeGosi: acc.employeeGosi + item.employeeGosi,
    }), { gross: 0, net: 0, employerGosi: 0, employeeGosi: 0 });
    return totals;
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>
      </div>

      {/* Payroll Run Selector */}
      <Card className="card-jisr">
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
              <SelectTrigger className="w-36"><SelectValue placeholder="Month" /></SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <SelectItem key={m} value={m.toString()}>{m.toString().padStart(2, '0')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
              <SelectTrigger className="w-32"><SelectValue placeholder="Year" /></SelectTrigger>
              <SelectContent>
                {[2024, 2025, 2023].map((y) => (
                  <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger className="w-56"><SelectValue placeholder={t.branch} /></SelectTrigger>
              <SelectContent>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge variant="info" className="ml-auto">{getStatusBadge(currentRun?.status || 'DRAFT')}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="run">{t.wizard.step1}</TabsTrigger>
          <TabsTrigger value="calculate">{t.wizard.step2}</TabsTrigger>
          <TabsTrigger value="adjust">{t.wizard.step3}</TabsTrigger>
          <TabsTrigger value="approve">{t.wizard.step4}</TabsTrigger>
          <TabsTrigger value="export">{t.wizard.step5}</TabsTrigger>
        </TabsList>

        {/* Tab 1: Run Payroll */}
        <TabsContent value="run" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                {t.wizard.step1}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4 mb-6">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.earnings.totalEarnings}</p>
                  <p className="text-2xl font-bold">{formatCurrency(totals.gross)}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.employerCosts.employerGosi}</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(totals.employerGosi)}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.deductions.employeeGosi}</p>
                  <p className="text-2xl font-bold text-amber-600">{formatCurrency(totals.employeeGosi)}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.netSalary}</p>
                  <p className="text-2xl font-bold text-jisr-primary">{formatCurrency(totals.net)}</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{tc('name')}</TableHead>
                      <TableHead>{t.earnings.basicSalary}</TableHead>
                      <TableHead>{t.earnings.housingAllowance}</TableHead>
                      <TableHead>{t.earnings.transportAllowance}</TableHead>
                      <TableHead>{t.earnings.otherAllowances}</TableHead>
                      <TableHead>{t.earnings.overtimePay}</TableHead>
                      <TableHead>{t.earnings.bonus}</TableHead>
                      <TableHead>{t.earnings.totalEarnings}</TableHead>
                      <TableHead>{t.deductions.employeeGosi}</TableHead>
                      <TableHead>{t.deductions.totalDeductions}</TableHead>
                      <TableHead>{t.employerCosts.employerGosi}</TableHead>
                      <TableHead className="text-right">{t.netSalary}</TableHead>
                      <TableHead>{tc('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPayrollData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <p className="font-medium">{item.employeeName}</p>
                          <p className="text-xs text-muted-foreground">{item.employeeNumber}</p>
                        </TableCell>
                        <TableCell>{formatCurrency(item.basicSalary)}</TableCell>
                        <TableCell>{formatCurrency(item.housingAllowance)}</TableCell>
                        <TableCell>{formatCurrency(item.transportAllowance)}</TableCell>
                        <TableCell>{formatCurrency(item.otherAllowances)}</TableCell>
                        <TableCell>{formatCurrency(item.overtimePay)}</TableCell>
                        <TableCell>{formatCurrency(item.bonus)}</TableCell>
                        <TableCell className="font-medium">{formatCurrency(item.totalEarnings)}</TableCell>
                        <TableCell>{formatCurrency(item.employeeGosi)}</TableCell>
                        <TableCell>{formatCurrency(item.totalDeductions)}</TableCell>
                        <TableCell className="text-green-600">{formatCurrency(item.employerGosi)}</TableCell>
                        <TableCell className="text-right font-bold text-jisr-primary">{formatCurrency(item.netSalary)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setActiveTab('calculate')}>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button onClick={() => setActiveTab('calculate')}>
              {t.actions.calculate}
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </TabsContent>

        {/* Tab 2: Calculate & Review */}
        <TabsContent value="calculate" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle>{t.wizard.step2}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">Review calculated payroll. Click on any row to make adjustments.</p>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{tc('name')}</TableHead>
                      <TableHead>{t.earnings.totalEarnings}</TableHead>
                      <TableHead>{t.deductions.totalDeductions}</TableHead>
                      <TableHead>{t.employerCosts.employerGosi}</TableHead>
                      <TableHead className="text-right">{t.netSalary}</TableHead>
                      <TableHead>{tc('status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPayrollData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.employeeName}</TableCell>
                        <TableCell>{formatCurrency(item.totalEarnings)}</TableCell>
                        <TableCell>{formatCurrency(item.totalDeductions)}</TableCell>
                        <TableCell className="text-green-600">{formatCurrency(item.employerGosi)}</TableCell>
                        <TableCell className="text-right font-bold text-jisr-primary">{formatCurrency(item.netSalary)}</TableCell>
                        <TableCell><Badge variant="info">Calculated</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setActiveTab('run')}>
              <ChevronLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <Button onClick={() => setActiveTab('adjust')}>
              Next <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </TabsContent>

        {/* Tab 3: Adjustments */}
        <TabsContent value="adjust" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle>{t.wizard.step3}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">Make manual adjustments to bonuses, loans, advances, or other deductions.</p>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{tc('name')}</TableHead>
                      <TableHead>{t.earnings.bonus}</TableHead>
                      <TableHead>{t.earnings.commission}</TableHead>
                      <TableHead>{t.deductions.loanDeduction}</TableHead>
                      <TableHead>{t.deductions.advanceDeduction}</TableHead>
                      <TableHead>{t.deductions.otherDeductions}</TableHead>
                      <TableHead className="text-right">{t.netSalary}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPayrollData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.employeeName}</TableCell>
                        <TableCell>
                          <Input type="number" value={item.bonus} className="w-24" onChange={(e) => console.log(e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" value={item.commission} className="w-24" onChange={(e) => console.log(e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" value={item.loanDeduction} className="w-24" onChange={(e) => console.log(e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" value={item.advanceDeduction} className="w-24" onChange={(e) => console.log(e.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" value={item.otherDeductions} className="w-24" onChange={(e) => console.log(e.target.value)} />
                        </TableCell>
                        <TableCell className="text-right font-bold text-jisr-primary">{formatCurrency(item.netSalary)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setActiveTab('calculate')}>
              <ChevronLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <Button onClick={() => setActiveTab('approve')}>
              Next <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </TabsContent>

        {/* Tab 4: Approve & Lock */}
        <TabsContent value="approve" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                {t.wizard.step4}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-2">Confirm Payroll Lock</h4>
                <p className="text-amber-700 dark:text-amber-300 text-sm">
                  Once locked, this payroll run cannot be modified. Ensure all calculations and adjustments are correct before proceeding.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-lg border">
                  <p className="text-sm text-muted-foreground">Total Gross</p>
                  <p className="text-2xl font-bold">{formatCurrency(totals.gross)}</p>
                </div>
                <div className="p-4 rounded-lg border">
                  <p className="text-sm text-muted-foreground">Total Net</p>
                  <p className="text-2xl font-bold text-jisr-primary">{formatCurrency(totals.net)}</p>
                </div>
                <div className="p-4 rounded-lg border">
                  <p className="text-sm text-muted-foreground">Employer GOSI</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(totals.employerGosi)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="confirmLock" className="h-4 w-4" />
                <label htmlFor="confirmLock" className="text-sm">I confirm all calculations are correct and want to lock this payroll run</label>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setActiveTab('adjust')}>
              <ChevronLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <Button onClick={() => setActiveTab('export')}>
              {t.actions.approve} & Lock
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </TabsContent>

        {/* Tab 5: Export */}
        <TabsContent value="export" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                {t.wizard.step5}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => {}}>
                  <FileText className="h-8 w-8" />
                  <span>{t.exports.wpsSif}</span>
                  <span className="text-xs text-muted-foreground">Bank-ready SIF format</span>
                </Button>
                <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => {}}>
                  <FileText className="h-8 w-8" />
                  <span>{t.exports.wpsCsv}</span>
                  <span className="text-xs text-muted-foreground">CSV for review</span>
                </Button>
                <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => {}}>
                  <FileText className="h-8 w-8" />
                  <span>{t.exports.payrollSummary}</span>
                  <span className="text-xs text-muted-foreground">Complete summary</span>
                </Button>
              </div>
              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full" onClick={() => {}}>
                  <Eye className="mr-2 h-4 w-4" />
                  {t.exports.payslip} - Generate for selected employee
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}