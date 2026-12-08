'use client';

import { useTranslations } from 'next-intl';
import {
  Users,
  TrendingUp,
  DollarSign,
  Clock,
  AlertTriangle,
  FileText,
  Passport,
  IdCard,
  Briefcase,
  Calendar,
  Plus,
  Play,
  Eye,
  ExternalLink,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#1E3A8A', '#0D9488', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

interface ExpiryItem {
  id: string;
  employeeName: string;
  employeeNameAr: string;
  employeeNumber: string;
  type: 'iqama' | 'passport' | 'qiwa' | 'probation';
  expiryDate: Date;
  daysLeft: number;
  status: 'expired' | 'expiring_soon' | 'expiring_later' | 'valid';
}

const mockExpiryData: ExpiryItem[] = [
  { id: '1', employeeName: 'Abdul Rahman', employeeNameAr: 'عبدالرحمن', employeeNumber: 'EMP-012', type: 'iqama', expiryDate: new Date('2024-12-20'), daysLeft: 12, status: 'expiring_soon' },
  { id: '2', employeeName: 'Muhammad Ali', employeeNameAr: 'محمد علي', employeeNumber: 'EMP-008', type: 'iqama', expiryDate: new Date('2026-01-19'), daysLeft: 42, status: 'expiring_later' },
  { id: '3', employeeName: 'Khalid Al-Mutairi', employeeNameAr: 'خالد المطيري', employeeNumber: 'EMP-005', type: 'passport', expiryDate: new Date('2026-09-30'), daysLeft: 296, status: 'valid' },
  { id: '4', employeeName: 'Aisha Al-Harbi', employeeNameAr: 'عائشة الحربي', employeeNumber: 'EMP-011', type: 'probation', expiryDate: new Date('2025-01-01'), daysLeft: 24, status: 'expiring_soon' },
  { id: '5', employeeName: 'Abdul Rahman', employeeNameAr: 'عبدالرحمن', employeeNumber: 'EMP-012', type: 'qiwa', expiryDate: new Date('2024-12-31'), daysLeft: 23, status: 'expiring_soon' },
];

const payrollData = [
  { month: 'Jun', payroll: 285000, gosiEmployee: 28500, gosiEmployer: 34200 },
  { month: 'Jul', payroll: 292000, gosiEmployee: 29200, gosiEmployer: 35040 },
  { month: 'Aug', payroll: 288000, gosiEmployee: 28800, gosiEmployer: 34560 },
  { month: 'Sep', payroll: 295000, gosiEmployee: 29500, gosiEmployer: 35400 },
  { month: 'Oct', payroll: 301000, gosiEmployee: 30100, gosiEmployer: 36120 },
  { month: 'Nov', payroll: 298000, gosiEmployee: 29800, gosiEmployer: 35760 },
];

const departmentData = [
  { name: 'Executive', value: 1, saudi: 1, expat: 0 },
  { name: 'HR', value: 2, saudi: 2, expat: 0 },
  { name: 'Finance', value: 2, saudi: 1, expat: 1 },
  { name: 'IT', value: 1, saudi: 1, expat: 0 },
  { name: 'Sales', value: 2, saudi: 2, expat: 0 },
  { name: 'Production', value: 3, saudi: 0, expat: 3 },
  { name: 'Quality', value: 1, saudi: 0, expat: 1 },
  { name: 'Maintenance', value: 1, saudi: 0, expat: 1 },
];

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const tc = useTranslations('common');

  const getStatusBadge = (status: ExpiryItem['status']) => {
    const variants = {
      expired: 'badge-error',
      expiring_soon: 'badge-warning',
      expiring_later: 'badge-info',
      valid: 'badge-success',
    };
    const labels = {
      expired: tc('expired'),
      expiring_soon: tc('expiringSoon'),
      expiring_later: tc('expiringLater'),
      valid: tc('valid'),
    };
    return <Badge variant={variants[status] as any}>{labels[status]}</Badge>;
  };

  const getTypeIcon = (type: ExpiryItem['type']) => {
    switch (type) {
      case 'iqama': return <IdCard className="h-4 w-4" />;
      case 'passport': return <Passport className="h-4 w-4" />;
      case 'qiwa': return <Briefcase className="h-4 w-4" />;
      case 'probation': return <Calendar className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: ExpiryItem['type']) => {
    const labels = {
      iqama: tc('iqama'),
      passport: tc('passport'),
      qiwa: tc('qiwaContract'),
      probation: tc('probation'),
    };
    return labels[type];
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
          <Button variant="outline" size="sm"><Plus className="mr-2 h-4 w-4" />{tc('addEmployee')}</Button>
          <Button variant="outline" size="sm"><Play className="mr-2 h-4 w-4" />{t.actions.runPayroll}</Button>
          <Button size="sm"><Eye className="mr-2 h-4 w-4" />{t.actions.approveLeaves}</Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="card-jisr card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t.kpi.totalEmployees}</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+2 this month</p>
          </CardContent>
        </Card>
        <Card className="card-jisr card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t.kpi.saudizationRate}</CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">58.3%</span>
              <Badge variant="secondary">High Green</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Target: 60% for Platinum</p>
          </CardContent>
        </Card>
        <Card className="card-jisr card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t.kpi.monthlyPayroll}</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">SAR 298,000</div>
            <p className="text-xs text-muted-foreground">Incl. GOSI: SAR 65,560</p>
          </CardContent>
        </Card>
        <Card className="card-jisr card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t.kpi.attendanceRate}</CardTitle>
            <Clock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">94.2%</div>
            <p className="text-xs text-muted-foreground">11 absent / 12 employees</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Left Column - Charts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Payroll Chart */}
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle>{t.widgets.payrollChart}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={payrollData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis dataKey="month" type="category" width={60} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      formatter={(value: number) => [`SAR ${value.toLocaleString()}`, '']}
                      labelFormatter={(label: string) => label}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    />
                    <Legend />
                    <Bar dataKey="payroll" fill="#1E3A8A" radius={[0, 4, 4, 0]} name="Payroll" />
                    <Bar dataKey="gosiEmployer" fill="#0D9488" radius={[0, 4, 4, 0]} name="Employer GOSI" />
                    <Bar dataKey="gosiEmployee" fill="#F59E0B" radius={[0, 4, 4, 0]} name="Employee GOSI" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Headcount Chart */}
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle>{t.widgets.headcountChart}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={departmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {departmentData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => [value.toString(), name]}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {departmentData.map((dept, index) => (
                  <div key={dept.name} className="flex items-center gap-1 text-xs">
                    <span className="w-3 h-3 rounded" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span>{dept.name} ({dept.saudi}🇸🇦/{dept.expat}🌍)</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Expiry Tracker & Quick Actions */}
        <div className="lg:col-span-3 space-y-6">
          {/* Document Expiry Tracker */}
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t.widgets.documentExpiry}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockExpiryData.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                      item.status === 'expired' && 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
                      item.status === 'expiring_soon' && 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800',
                      item.status === 'expiring_later' && 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800',
                      item.status === 'valid' && 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                    )}
                  >
                    <div className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg',
                      item.status === 'expired' && 'bg-red-100 text-red-600',
                      item.status === 'expiring_soon' && 'bg-amber-100 text-amber-600',
                      item.status === 'expiring_later' && 'bg-blue-100 text-blue-600',
                      item.status === 'valid' && 'bg-green-100 text-green-600'
                    )}>
                      {getTypeIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {item.employeeName} / {item.employeeNameAr}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.employeeNumber} • {getTypeLabel(item.type)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {getStatusBadge(item.status)}
                      <span className="text-xs text-muted-foreground">
                        {item.daysLeft > 0 ? `${item.daysLeft} ${tc('daysLeft')}` : `${Math.abs(item.daysLeft)} ${tc('daysLeft')} ago`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button variant="outline" className="w-full" size="sm">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View All Expiries
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle>{t.widgets.quickActions}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => {}}>
                  <Play className="h-6 w-6" />
                  <span>{t.actions.runPayroll}</span>
                  <span className="text-xs text-muted-foreground">Process Nov 2024 payroll</span>
                </Button>
                <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => {}}>
                  <Plus className="h-6 w-6" />
                  <span>{tc('addEmployee')}</span>
                  <span className="text-xs text-muted-foreground">Add new team member</span>
                </Button>
                <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => {}}>
                  <Eye className="h-6 w-6" />
                  <span>{t.actions.approveLeaves}</span>
                  <span className="text-xs text-muted-foreground">3 pending requests</span>
                </Button>
                <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => {}}>
                  <AlertTriangle className="h-6 w-6" />
                  <span>Compliance Check</span>
                  <span className="text-xs text-muted-foreground">Review expiring documents</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}