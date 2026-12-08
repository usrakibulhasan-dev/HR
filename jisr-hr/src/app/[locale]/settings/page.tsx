'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Building2,
  Building,
  Users,
  FileText,
  Clock,
  Shield,
  UserCog,
  Globe,
  Save,
  Plus,
  Edit,
  Trash2,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface Branch {
  id: string;
  nameEn: string;
  nameAr: string;
  code: string;
  city: string;
  isHeadquarters: boolean;
}

interface Department {
  id: string;
  nameEn: string;
  nameAr: string;
  code: string;
  branch: string;
}

const branches: Branch[] = [
  { id: 'branch-riyadh-hq', nameEn: 'Riyadh Headquarters', nameAr: 'المقر الرئيسي - الرياض', code: 'RYH-HQ', city: 'Riyadh', isHeadquarters: true },
  { id: 'branch-jeddah-plant', nameEn: 'Jeddah Manufacturing Plant', nameAr: 'مصنع جدة', code: 'JED-PLANT', city: 'Jeddah', isHeadquarters: false },
  { id: 'branch-dammam-branch', nameEn: 'Dammam Sales Branch', nameAr: 'فرع الدمام للمبيعات', code: 'DMM-SALES', city: 'Dammam', isHeadquarters: false },
];

const departments: Department[] = [
  { id: 'dept-executive', nameEn: 'Executive Management', nameAr: 'الإدارة التنفيذية', code: 'EXEC', branch: 'Riyadh Headquarters' },
  { id: 'dept-hr', nameEn: 'Human Resources', nameAr: 'الموارد البشرية', code: 'HR', branch: 'Riyadh Headquarters' },
  { id: 'dept-finance', nameEn: 'Finance & Accounting', nameAr: 'المالية والمحاسبة', code: 'FIN', branch: 'Riyadh Headquarters' },
  { id: 'dept-it', nameEn: 'Information Technology', nameAr: 'تقنية المعلومات', code: 'IT', branch: 'Riyadh Headquarters' },
  { id: 'dept-sales', nameEn: 'Sales & Marketing', nameAr: 'المبيعات والتسويق', code: 'SAL', branch: 'Riyadh Headquarters' },
  { id: 'dept-production', nameEn: 'Production', nameAr: 'الإنتاج', code: 'PROD', branch: 'Jeddah Manufacturing Plant' },
  { id: 'dept-quality', nameEn: 'Quality Assurance', nameAr: 'ضمان الجودة', code: 'QA', branch: 'Jeddah Manufacturing Plant' },
  { id: 'dept-maintenance', nameEn: 'Maintenance & Engineering', nameAr: 'الصيانة والهندسة', code: 'MAINT', branch: 'Jeddah Manufacturing Plant' },
  { id: 'dept-dammam-sales', nameEn: 'Eastern Region Sales', nameAr: 'مبيعات المنطقة الشرقية', code: 'DMM-SAL', branch: 'Dammam Sales Branch' },
];

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tc = useTranslations('common');

  const [activeTab, setActiveTab] = useState('company');
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [branchForm, setBranchForm] = useState({ nameEn: '', nameAr: '', code: '', city: '', isHeadquarters: false });
  const [deptForm, setDeptForm] = useState({ nameEn: '', nameAr: '', code: '', branch: '' });
  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [deptDialogOpen, setDeptDialogOpen] = useState(false);

  const handleBranchSubmit = () => {
    if (editingBranch) {
      // Update
    } else {
      // Create
    }
    setBranchDialogOpen(false);
    setEditingBranch(null);
    setBranchForm({ nameEn: '', nameAr: '', code: '', city: '', isHeadquarters: false });
  };

  const handleDeptSubmit = () => {
    if (editingDept) {
      // Update
    } else {
      // Create
    }
    setDeptDialogOpen(false);
    setEditingDept(null);
    setDeptForm({ nameEn: '', nameAr: '', code: '', branch: '' });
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
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="company"><Building2 className="mr-2 h-4 w-4" />{t.tabs.company}</TabsTrigger>
          <TabsTrigger value="branches"><Building className="mr-2 h-4 w-4" />{t.tabs.branches}</TabsTrigger>
          <TabsTrigger value="departments"><Users className="mr-2 h-4 w-4" />{t.tabs.departments}</TabsTrigger>
          <TabsTrigger value="leavePolicies"><FileText className="mr-2 h-4 w-4" />{t.tabs.leavePolicies}</TabsTrigger>
          <TabsTrigger value="shifts"><Clock className="mr-2 h-4 w-4" />{t.tabs.shifts}</TabsTrigger>
          <TabsTrigger value="users"><UserCog className="mr-2 h-4 w-4" />{t.tabs.users}</TabsTrigger>
          <TabsTrigger value="integrations"><Globe className="mr-2 h-4 w-4" />{t.tabs.integrations}</TabsTrigger>
        </TabsList>

        {/* Company Info Tab */}
        <TabsContent value="company" className="space-y-6">
          <Card className="card-jisr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {t.company.nameEn}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <Input label={t.company.nameEn} defaultValue="Al-Yamamah Group" />
                <Input label={t.company.nameAr} defaultValue="مجموعة اليمامة" />
                <Input label={t.company.commercialRegNo} defaultValue="1010123456" />
                <Input label={t.company.unifiedNumber} defaultValue="7001234567" />
                <Input label={t.company.gosiNumber} defaultValue="12345678" />
                <Input label={t.company.mudadCompanyId} defaultValue="MUDAD-1010123456" />
                <Input label={t.company.qiwaCompanyId} defaultValue="QIWA-1010123456" />
                <Input label={t.company.city} defaultValue="Riyadh" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Textarea label={t.company.addressEn} defaultValue="King Fahd Road, Olaya District, Riyadh 12211" rows={2} />
                <Textarea label={t.company.addressAr} defaultValue="طريق الملك فهد، حي العليا، الرياض 12211" rows={2} />
              </div>
              <div className="grid gap-4 md:grid-cols-4">
                <Input label={t.company.phone} defaultValue="+966114567890" />
                <Input label={t.company.email} defaultValue="hr@alyamamah.com.sa" type="email" />
                <Input label={t.company.primaryColor} defaultValue="#1E3A8A" type="color" />
                <Input label={t.company.secondaryColor} defaultValue="#0D9488" type="color" />
              </div>
              <div className="flex justify-end">
                <Button><Save className="mr-2 h-4 w-4" />{tc('save')}</Button>
              </div>
            </CardContent          </Card>
        </TabsContent>

        {/* Branches Tab */}
        <TabsContent value="branches" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t.tabs.branches}</h2>
            <Button onClick={() => { setEditingBranch(null); setBranchForm({ nameEn: '', nameAr: '', code: '', city: '', isHeadquarters: false }); setBranchDialogOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />{tc('add')}
            </Button>
          </div>
          <Card className="card-jisr">
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t.company.nameEn}</TableHead>
                      <TableHead>{t.company.nameAr}</TableHead>
                      <TableHead>{t.company.code}</TableHead>
                      <TableHead>{t.company.city}</TableHead>
                      <TableHead>{t.company.isHeadquarters ? 'Headquarters' : 'Branch'}</TableHead>
                      <TableHead>{tc('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {branches.map((branch) => (
                      <TableRow key={branch.id}>
                        <TableCell className="font-medium">{branch.nameEn}</TableCell>
                        <TableCell>{branch.nameAr}</TableCell>
                        <TableCell className="font-mono">{branch.code}</TableCell>
                        <TableCell>{branch.city}</TableCell>
                        <TableCell>
                          <Badge variant={branch.isHeadquarters ? 'success' : 'info'}>
                            {branch.isHeadquarters ? 'HQ' : 'Branch'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => { setEditingBranch(branch); setBranchForm({ nameEn: branch.nameEn, nameAr: branch.nameAr, code: branch.code, city: branch.city, isHeadquarters: branch.isHeadquarters }); setBranchDialogOpen(true); }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent          </Card>

          {/* Branch Dialog */}
          <div className={cn('fixed inset-0 z-50 flex items-center justify-center', branchDialogOpen ? 'block' : 'hidden')}>
            <div className="fixed inset-0 bg-black/50" onClick={() => setBranchDialogOpen(false)} />
            <div className="relative z-10 w-full max-w-md rounded-xl bg-white dark:bg-slate-900 shadow-xl p-6">
              <h3 className="text-lg font-semibold mb-4">{editingBranch ? 'Edit Branch' : 'Add Branch'}</h3>
              <div className="space-y-4">
                <Input label={t.company.nameEn} value={branchForm.nameEn} onChange={(e) => setBranchForm({...branchForm, nameEn: e.target.value})} />
                <Input label={t.company.nameAr} value={branchForm.nameAr} onChange={(e) => setBranchForm({...branchForm, nameAr: e.target.value})} />
                <Input label={t.company.code} value={branchForm.code} onChange={(e) => setBranchForm({...branchForm, code: e.target.value})} />
                <Input label={t.company.city} value={branchForm.city} onChange={(e) => setBranchForm({...branchForm, city: e.target.value})} />
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={branchForm.isHeadquarters} onChange={(e) => setBranchForm({...branchForm, isHeadquarters: e.target.checked})} className="h-4 w-4" />
                  <span>{t.company.isHeadquarters ? 'Headquarters' : 'Branch'}</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={() => setBranchDialogOpen(false)}>{tc('cancel')}</Button>
                <Button onClick={handleBranchSubmit}>{tc('save')}</Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t.tabs.departments}</h2>
            <Button onClick={() => { setEditingDept(null); setDeptForm({ nameEn: '', nameAr: '', code: '', branch: '' }); setDeptDialogOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />{tc('add')}
            </Button>
          </div>
          <Card className="card-jisr">
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t.company.nameEn}</TableHead>
                      <TableHead>{t.company.nameAr}</TableHead>
                      <TableHead>{t.company.code}</TableHead>
                      <TableHead>{t.tabs.branches}</TableHead>
                      <TableHead>{tc('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {departments.map((dept) => (
                      <TableRow key={dept.id}>
                        <TableCell className="font-medium">{dept.nameEn}</TableCell>
                        <TableCell>{dept.nameAr}</TableCell>
                        <TableCell className="font-mono">{dept.code}</TableCell>
                        <TableCell>{dept.branch}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => { setEditingDept(dept); setDeptForm({ nameEn: dept.nameEn, nameAr: dept.nameAr, code: dept.code, branch: dept.branch }); setDeptDialogOpen(true); }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent          </Card>

          {/* Department Dialog */}
          <div className={cn('fixed inset-0 z-50 flex items-center justify-center', deptDialogOpen ? 'block' : 'hidden')}>
            <div className="fixed inset-0 bg-black/50" onClick={() => setDeptDialogOpen(false)} />
            <div className="relative z-10 w-full max-w-md rounded-xl bg-white dark:bg-slate-900 shadow-xl p-6">
              <h3 className="text-lg font-semibold mb-4">{editingDept ? 'Edit Department' : 'Add Department'}</h3>
              <div className="space-y-4">
                <Input label={t.company.nameEn} value={deptForm.nameEn} onChange={(e) => setDeptForm({...deptForm, nameEn: e.target.value})} />
                <Input label={t.company.nameAr} value={deptForm.nameAr} onChange={(e) => setDeptForm({...deptForm, nameAr: e.target.value})} />
                <Input label={t.company.code} value={deptForm.code} onChange={(e) => setDeptForm({...deptForm, code: e.target.value})} />
                <Select value={deptForm.branch} onValueChange={(v) => setDeptForm({...deptForm, branch: v})}>
                  <SelectTrigger><SelectValue placeholder={t.tabs.branches} /></SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.nameEn}>{b.nameEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={() => setDeptDialogOpen(false)}>{tc('cancel')}</Button>
                <Button onClick={handleDeptSubmit}>{tc('save')}</Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Placeholder tabs */}
        {['leavePolicies', 'shifts', 'users', 'integrations'].map((tab) => (
          <TabsContent key={tab} value={tab} className="space-y-6">
            <Card className="card-jisr">
              <CardHeader>
                <CardTitle>{t.tabs[tab as keyof typeof t.tabs]}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Coming soon: {tab} management interface</p>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}