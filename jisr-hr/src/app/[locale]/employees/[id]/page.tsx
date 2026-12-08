'use client';

import { useTranslations } from 'next-intl';
import {
  User,
  Briefcase,
  Calendar,
  DollarSign,
  CreditCard,
  FileText,
  Package,
  Award,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn, formatCurrency, formatDate, getInitials } from '@/lib/utils';

interface Employee {
  id: string;
  employeeNumber: string;
  firstNameEn: string;
  lastNameEn: string;
  firstNameAr: string;
  lastNameAr: string;
  positionEn: string;
  positionAr: string;
  department: string;
  branch: string;
  nationality: 'SAUDI' | 'EXPAT';
  nationalId?: string;
  iqamaNumber?: string;
  iqamaExpiryDate?: string;
  passportNumber?: string;
  passportExpiryDate?: string;
  gosiNumber: string;
  gosiStatus: string;
  contractType: string;
  joinDate: string;
  probationEndDate?: string;
  contractEndDate?: string;
  status: string;
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowances: number;
  bankName: string;
  iban: string;
  avatarUrl?: string;
}

const mockEmployee: Employee = {
  id: '1',
  employeeNumber: 'EMP-001',
  firstNameEn: 'Abdullah',
  lastNameEn: 'Al-Saud',
  firstNameAr: 'عبدالله',
  lastNameAr: 'آل سعود',
  positionEn: 'Chief Executive Officer',
  positionAr: 'الرئيس التنفيذي',
  department: 'Executive Management',
  branch: 'Riyadh Headquarters',
  nationality: 'SAUDI',
  nationalId: '1012345678',
  iqamaNumber: undefined,
  iqamaExpiryDate: undefined,
  passportNumber: 'A1234567',
  passportExpiryDate: '2030-03-15',
  gosiNumber: '123456789012',
  gosiStatus: 'ACTIVE',
  contractType: 'UNLIMITED',
  joinDate: '2010-01-15',
  probationEndDate: '2010-04-15',
  contractEndDate: undefined,
  status: 'ACTIVE',
  basicSalary: 45000,
  housingAllowance: 15000,
  transportAllowance: 5000,
  otherAllowances: 10000,
  bankName: 'Al Rajhi',
  iban: 'SA0380000000608010167519',
};

export default function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const t = useTranslations('employees');
  const tc = useTranslations('common');

  const emp = mockEmployee;
  const grossSalary = emp.basicSalary + emp.housingAllowance + emp.transportAllowance + emp.otherAllowances;

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'info' | 'default'> = {
      ACTIVE: 'success',
      ON_LEAVE: 'info',
      PROBATION: 'warning',
      TERMINATED: 'error',
      RESIGNED: 'default',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  const getNationalityBadge = (nat: 'SAUDI' | 'EXPAT') => (
    <Badge variant={nat === 'SAUDI' ? 'success' : 'info'}>
      {nat === 'SAUDI' ? 'Saudi' : 'Expat'}
    </Badge>
  );

  const getExpiryStatus = (dateStr?: string) => {
    if (!dateStr) return { label: 'N/A', variant: 'default' as const };
    const days = Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days < 0) return { label: 'Expired', variant: 'error' as const };
    if (days <= 30) return { label: `${days} days left`, variant: 'warning' as const };
    if (days <= 60) return { label: `${days} days left`, variant: 'info' as const };
    return { label: 'Valid', variant: 'success' as const };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon"><ChevronRight className="h-4 w-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {emp.firstNameEn} {emp.lastNameEn}
            </h1>
            <p className="text-muted-foreground">{emp.firstNameAr} {emp.lastNameAr}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline"><FileText className="mr-2 h-4 w-4" />{tc('export')}</Button>
          <Button><Edit className="mr-2 h-4 w-4" />{tc('edit')}</Button>
        </div>
      </div>

      {/* Profile Card */}
      <Card className="card-jisr">
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <div className="h-24 w-24 rounded-full bg-jisr-primary/10 flex items-center justify-center">
              <span className="text-3xl font-bold text-jisr-primary">{getInitials(emp.firstNameEn, emp.firstNameAr)}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-xl font-semibold">{emp.firstNameEn} {emp.lastNameEn}</span>
                {getStatusBadge(emp.status)}
                {getNationalityBadge(emp.nationality)}
              </div>
              <p className="text-muted-foreground mt-1">{emp.firstNameAr} {emp.lastNameAr}</p>
              <div className="flex flex-wrap gap-6 mt-3 text-sm">
                <span>{emp.employeeNumber}</span>
                <span>{emp.positionEn}</span>
                <span>{emp.department}</span>
                <span>{emp.branch}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-jisr-primary">{formatCurrency(grossSalary)}</p>
              <p className="text-sm text-muted-foreground">{tc('currency')}/month</p>
            </div>
          </div>
        </CardContent      </Card>

      {/* Tabs */}
      <Tabs defaultValue="personal" className="space-y-6">
        <TabsList>
          <TabsTrigger value="personal">{t.profile.personal}</TabsTrigger>
          <TabsTrigger value="job">{t.profile.jobDocs}</TabsTrigger>
          <TabsTrigger value="salary">{t.profile.salaryPayslips}</TabsTrigger>
          <TabsTrigger value="leave">{t.profile.leaveBalance}</TabsTrigger>
          <TabsTrigger value="assets">{t.profile.assets}</TabsTrigger>
          <TabsTrigger value="eosb">{t.profile.eosbPreview}</TabsTrigger>
        </TabsList>

        {/* Personal Tab */}
        <TabsContent value="personal" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="card-jisr">
              <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div><p className="text-sm text-muted-foreground">Gender</p><p className="font-medium">Male</p></div>
                  <div><p className="text-sm text-muted-foreground">Marital Status</p><p className="font-medium">Married</p></div>
                  <div><p className="text-sm text-muted-foreground">Religion</p><p className="font-medium">Muslim</p></div>
                  <div><p className="text-sm text-muted-foreground">Date of Birth</p><p className="font-medium">1975-03-15</p></div>
                  <div><p className="text-sm text-muted-foreground">Mobile</p><p className="font-medium">+966501234567</p></div>
                  <div><p className="text-sm text-muted-foreground">Email</p><p className="font-medium">abdullah.alsaud@alyamamah.com.sa</p></div>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">Emergency Contact</p>
                  <p className="font-medium">Fahad Al-Saud (Brother) - +966501234568</p>
                </div>
              </CardContent            </Card>

            <Card className="card-jisr">
              <CardHeader><CardTitle>Government Documents</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">National ID</p>
                    <p className="font-medium font-mono">{emp.nationalId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Passport</p>
                    <p className="font-medium font-mono">{emp.passportNumber}</p>
                    <Badge variant={getExpiryStatus(emp.passportExpiryDate).variant}>
                      {getExpiryStatus(emp.passportExpiryDate).label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">GOSI Number</p>
                    <p className="font-medium font-mono">{emp.gosiNumber}</p>
                    <Badge variant="success">{emp.gosiStatus}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Qiwa Contract</p>
                    <p className="font-medium font-mono">QIWA-EMP-001</p>
                    <Badge variant="success">ACTIVE</Badge>
                  </div>
                </div>
              </CardContent            </Card>
          </div>
        </TabsContent>

        {/* Job Tab */}
        <TabsContent value="job" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader><CardTitle>Employment Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">{t.form.contractType}</p>
                  <p className="font-medium">{emp.contractType === 'UNLIMITED' ? 'Unlimited' : 'Fixed Term'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.form.joinDate}</p>
                  <p className="font-medium">{formatDate(emp.joinDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Probation End</p>
                  <p className="font-medium">{emp.probationEndDate ? formatDate(emp.probationEndDate) : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Contract End</p>
                  <p className="font-medium">{emp.contractEndDate ? formatDate(emp.contractEndDate) : 'N/A (Unlimited)'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Position (EN)</p>
                  <p className="font-medium">{emp.positionEn}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Position (AR)</p>
                  <p className="font-medium">{emp.positionAr}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Grade Level</p>
                  <p className="font-medium">10</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Department</p>
                  <p className="font-medium">{emp.department}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Branch</p>
                  <p className="font-medium">{emp.branch}</p>
                </div>
              </div>
            </CardContent          </Card>
        </TabsContent>

        {/* Salary Tab */}
        <TabsContent value="salary" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader><CardTitle>Compensation Breakdown</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.form.basicSalary}</p>
                  <p className="text-2xl font-bold">{formatCurrency(emp.basicSalary)}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.form.housingAllowance}</p>
                  <p className="text-2xl font-bold">{formatCurrency(emp.housingAllowance)}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.form.transportAllowance}</p>
                  <p className="text-2xl font-bold">{formatCurrency(emp.transportAllowance)}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">{t.form.otherAllowances}</p>
                  <p className="text-2xl font-bold">{formatCurrency(emp.otherAllowances)}</p>
                </div>
              </div>
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <span className="text-lg font-medium">Gross Monthly Salary</span>
                <span className="text-2xl font-bold text-jisr-primary">{formatCurrency(grossSalary)}</span>
              </div>
            </CardContent          </Card>

          <Card className="card-jisr">
            <CardHeader><CardTitle>Bank Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Bank</p>
                  <p className="font-medium">{emp.bankName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">IBAN</p>
                  <p className="font-medium font-mono text-sm">{emp.iban}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Account Holder</p>
                  <p className="font-medium">{emp.firstNameEn} {emp.lastNameEn}</p>
                </div>
              </div>
            </CardContent          </Card>

          <Card className="card-jisr">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Payslips</CardTitle>
              <Button variant="outline" size="sm"><FileText className="mr-2 h-4 w-4" />Generate Payslip</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['Nov 2024', 'Oct 2024', 'Sep 2024'].map((month, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="font-medium">{month}</span>
                    <Button variant="ghost" size="sm"><Eye className="h-4 w-4" />View</Button>
                  </div>
                ))}
              </div>
            </CardContent          </Card>
        </TabsContent>

        {/* Leave Tab */}
        <TabsContent value="leave" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader><CardTitle>Leave Balances (2024)</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { type: 'Annual', entitled: 30, used: 10, balance: 20 },
                  { type: 'Sick', entitled: 120, used: 3, balance: 117 },
                  { type: 'Hajj', entitled: 15, used: 0, balance: 15 },
                  { type: 'Marriage', entitled: 5, used: 0, balance: 5 },
                  { type: 'Paternity', entitled: 3, used: 0, balance: 3 },
                  { type: 'Bereavement', entitled: 5, used: 0, balance: 5 },
                ].map((leave) => (
                  <div key={leave.type} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">{leave.type}</span>
                      <Badge variant={leave.balance > 10 ? 'success' : 'warning'}>{leave.balance} days</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div>Entitled: {leave.entitled} days</div>
                      <div>Used: {leave.used} days</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent          </Card>
        </TabsContent>

        {/* Assets Tab */}
        <TabsContent value="assets" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Assigned Assets</CardTitle>
              <Button variant="outline" size="sm"><Plus className="mr-2 h-4 w-4" />Assign Asset</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: 'MacBook Pro 16"', category: 'Laptop', assigned: '2023-01-20', condition: 'Good', serial: 'MBP16-2023-001' },
                  { name: 'iPhone 15 Pro', category: 'Mobile Phone', assigned: '2023-10-05', condition: 'Excellent', serial: 'IP15P-001' },
                  { name: 'Toyota Camry 2023', category: 'Company Vehicle', assigned: '2023-03-10', condition: 'Good', serial: 'TOY-CAM-2023-001' },
                ].map((asset, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <div>
                      <p className="font-medium">{asset.name}</p>
                      <p className="text-sm text-muted-foreground">{asset.category} • {asset.serial}</p>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div>Assigned: {formatDate(asset.assigned)}</div>
                      <div>Condition: {asset.condition}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent          </Card>
        </TabsContent>

        {/* EOSB Tab */}
        <TabsContent value="eosb" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader><CardTitle>End-of-Service Benefits Preview</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">Based on current salary and service (as of today). Calculated per Saudi Labor Law Articles 84 & 85.</p>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">Base Wage</p>
                  <p className="text-2xl font-bold">{formatCurrency(grossSalary)}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">Years of Service</p>
                  <p className="text-2xl font-bold">14.9 years</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-muted-foreground">Est. Gratuity (Art. 84)</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(450000)}</p>
                </div>
              </div>
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                <p className="text-sm text-muted-foreground">Total Settlement (Employer Termination)</p>
                <p className="text-3xl font-bold text-jisr-primary">{formatCurrency(520000)}</p>
              </div>
              <Button variant="outline" className="w-full">
                <Award className="mr-2 h-4 w-4" />
                Open Full EOSB Calculator
              </Button>
            </CardContent          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}