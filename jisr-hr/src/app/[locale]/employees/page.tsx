'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Plus,
  Search,
  Filter,
  ChevronDown,
  MoreHorizontal,
  Edit,
  Eye,
  Trash2,
  Download,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, formatCurrency, getInitials } from '@/lib/utils';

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
  gosiStatus: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowances: number;
  joinDate: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'PROBATION' | 'TERMINATED' | 'RESIGNED';
  avatarUrl?: string;
}

const mockEmployees: Employee[] = [
  {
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
    gosiStatus: 'ACTIVE',
    basicSalary: 45000,
    housingAllowance: 15000,
    transportAllowance: 5000,
    otherAllowances: 10000,
    joinDate: '2010-01-15',
    status: 'ACTIVE',
  },
  {
    id: '2',
    employeeNumber: 'EMP-002',
    firstNameEn: 'Fatima',
    lastNameEn: 'Al-Ghamdi',
    firstNameAr: 'فاطمة',
    lastNameAr: 'الغمدی',
    positionEn: 'HR Director',
    positionAr: 'مديرة الموارد البشرية',
    department: 'Human Resources',
    branch: 'Riyadh Headquarters',
    nationality: 'SAUDI',
    nationalId: '1023456789',
    gosiStatus: 'ACTIVE',
    basicSalary: 28000,
    housingAllowance: 10000,
    transportAllowance: 3000,
    otherAllowances: 5000,
    joinDate: '2012-03-01',
    status: 'ACTIVE',
  },
  {
    id: '3',
    employeeNumber: 'EMP-003',
    firstNameEn: 'Mohammed',
    lastNameEn: 'Al-Otaibi',
    firstNameAr: 'محمد',
    lastNameAr: 'العتيبي',
    positionEn: 'Finance Manager',
    positionAr: 'مدير المالية',
    department: 'Finance & Accounting',
    branch: 'Riyadh Headquarters',
    nationality: 'SAUDI',
    nationalId: '1034567890',
    gosiStatus: 'ACTIVE',
    basicSalary: 22000,
    housingAllowance: 8000,
    transportAllowance: 2500,
    otherAllowances: 4000,
    joinDate: '2015-09-01',
    status: 'ACTIVE',
  },
  {
    id: '4',
    employeeNumber: 'EMP-004',
    firstNameEn: 'Sarah',
    lastNameEn: 'Al-Qahtani',
    firstNameAr: 'سارة',
    lastNameAr: 'القحطاني',
    positionEn: 'IT Manager',
    positionAr: 'مديرة تقنية المعلومات',
    department: 'Information Technology',
    branch: 'Riyadh Headquarters',
    nationality: 'SAUDI',
    nationalId: '1045678901',
    gosiStatus: 'ACTIVE',
    basicSalary: 20000,
    housingAllowance: 7000,
    transportAllowance: 2000,
    otherAllowances: 3000,
    joinDate: '2018-02-15',
    status: 'ACTIVE',
  },
  {
    id: '5',
    employeeNumber: 'EMP-005',
    firstNameEn: 'Khalid',
    lastNameEn: 'Al-Mutairi',
    firstNameAr: 'خالد',
    lastNameAr: 'المطيري',
    positionEn: 'Senior Sales Executive',
    positionAr: 'تنفيذي مبيعات أول',
    department: 'Sales & Marketing',
    branch: 'Riyadh Headquarters',
    nationality: 'SAUDI',
    nationalId: '1056789012',
    gosiStatus: 'ACTIVE',
    basicSalary: 15000,
    housingAllowance: 5000,
    transportAllowance: 3000,
    otherAllowances: 5000,
    joinDate: '2019-06-01',
    status: 'ACTIVE',
  },
  {
    id: '6',
    employeeNumber: 'EMP-006',
    firstNameEn: 'Rajesh',
    lastNameEn: 'Kumar',
    firstNameAr: 'راجيش',
    lastNameAr: 'كومار',
    positionEn: 'Production Manager',
    positionAr: 'مدير الإنتاج',
    department: 'Production',
    branch: 'Jeddah Manufacturing Plant',
    nationality: 'EXPAT',
    iqamaNumber: '2156789012',
    gosiStatus: 'ACTIVE',
    basicSalary: 18000,
    housingAllowance: 5000,
    transportAllowance: 1500,
    otherAllowances: 2000,
    joinDate: '2022-02-01',
    status: 'ACTIVE',
  },
  {
    id: '7',
    employeeNumber: 'EMP-007',
    firstNameEn: 'Ahmed',
    lastNameEn: 'Hassan',
    firstNameAr: 'أحمد',
    lastNameAr: 'حسن',
    positionEn: 'Quality Engineer',
    positionAr: 'مهندس جودة',
    department: 'Quality Assurance',
    branch: 'Jeddah Manufacturing Plant',
    nationality: 'EXPAT',
    iqamaNumber: '2267890123',
    gosiStatus: 'ACTIVE',
    basicSalary: 12000,
    housingAllowance: 3000,
    transportAllowance: 1000,
    otherAllowances: 1500,
    joinDate: '2023-04-01',
    status: 'ACTIVE',
  },
  {
    id: '8',
    employeeNumber: 'EMP-008',
    firstNameEn: 'Muhammad',
    lastNameEn: 'Ali',
    firstNameAr: 'محمد',
    lastNameAr: 'علي',
    positionEn: 'Maintenance Technician',
    positionAr: 'فني صيانة',
    department: 'Maintenance & Engineering',
    branch: 'Jeddah Manufacturing Plant',
    nationality: 'EXPAT',
    iqamaNumber: '2378901234',
    gosiStatus: 'ACTIVE',
    basicSalary: 5000,
    housingAllowance: 1500,
    transportAllowance: 500,
    otherAllowances: 500,
    joinDate: '2024-02-01',
    status: 'PROBATION',
  },
  {
    id: '9',
    employeeNumber: 'EMP-009',
    firstNameEn: 'Omar',
    lastNameEn: 'Al-Dossary',
    firstNameAr: 'عمر',
    lastNameAr: 'الدوسري',
    positionEn: 'Sales Representative',
    positionAr: 'مندوب مبيعات',
    department: 'Eastern Region Sales',
    branch: 'Dammam Sales Branch',
    nationality: 'SAUDI',
    nationalId: '1067890123',
    gosiStatus: 'ACTIVE',
    basicSalary: 10000,
    housingAllowance: 3000,
    transportAllowance: 2000,
    otherAllowances: 2000,
    joinDate: '2021-03-15',
    status: 'ACTIVE',
  },
  {
    id: '10',
    employeeNumber: 'EMP-010',
    firstNameEn: 'Maria',
    lastNameEn: 'Santos',
    firstNameAr: 'ماريا',
    lastNameAr: 'سانتوس',
    positionEn: 'Accountant',
    positionAr: 'محاسبة',
    department: 'Finance & Accounting',
    branch: 'Riyadh Headquarters',
    nationality: 'EXPAT',
    iqamaNumber: '2489012345',
    gosiStatus: 'ACTIVE',
    basicSalary: 8000,
    housingAllowance: 2000,
    transportAllowance: 800,
    otherAllowances: 1000,
    joinDate: '2022-09-01',
    status: 'ACTIVE',
  },
  {
    id: '11',
    employeeNumber: 'EMP-011',
    firstNameEn: 'Aisha',
    lastNameEn: 'Al-Harbi',
    firstNameAr: 'عائشة',
    lastNameAr: 'الحربي',
    positionEn: 'HR Specialist',
    positionAr: 'أخصائي موارد بشرية',
    department: 'Human Resources',
    branch: 'Riyadh Headquarters',
    nationality: 'SAUDI',
    nationalId: '1078901234',
    gosiStatus: 'ACTIVE',
    basicSalary: 7000,
    housingAllowance: 2000,
    transportAllowance: 800,
    otherAllowances: 500,
    joinDate: '2024-10-01',
    status: 'PROBATION',
  },
  {
    id: '12',
    employeeNumber: 'EMP-012',
    firstNameEn: 'Abdul',
    lastNameEn: 'Rahman',
    firstNameAr: 'عبدالرحمن',
    lastNameAr: 'رحمن',
    positionEn: 'Factory Operator',
    positionAr: 'عامل مصنع',
    department: 'Production',
    branch: 'Jeddah Manufacturing Plant',
    nationality: 'EXPAT',
    iqamaNumber: '2590123456',
    gosiStatus: 'ACTIVE',
    basicSalary: 3500,
    housingAllowance: 1000,
    transportAllowance: 300,
    otherAllowances: 200,
    joinDate: '2022-07-01',
    status: 'ACTIVE',
  },
];

const departments = [
  'Executive Management',
  'Human Resources',
  'Finance & Accounting',
  'Information Technology',
  'Sales & Marketing',
  'Production',
  'Quality Assurance',
  'Maintenance & Engineering',
  'Eastern Region Sales',
];

const branches = [
  'Riyadh Headquarters',
  'Jeddah Manufacturing Plant',
  'Dammam Sales Branch',
];

const nationalities = [
  { value: 'SAUDI', label: 'Saudi' },
  { value: 'EXPAT', label: 'Expat' },
];

const statuses = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_LEAVE', label: 'On Leave' },
  { value: 'PROBATION', label: 'Probation' },
  { value: 'TERMINATED', label: 'Terminated' },
  { value: 'RESIGNED', label: 'Resigned' },
];

export default function EmployeesPage() {
  const t = useTranslations('employees');
  const tc = useTranslations('common');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedNationality, setSelectedNationality] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);

  const filteredEmployees = mockEmployees.filter((emp) => {
    const matchesSearch =
      emp.employeeNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `${emp.firstNameEn} ${emp.lastNameEn}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `${emp.firstNameAr} ${emp.lastNameAr}`.includes(searchQuery) ||
      emp.positionEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (emp.nationalId?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
      (emp.iqamaNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

    const matchesDepartment = !selectedDepartment || emp.department === selectedDepartment;
    const matchesBranch = !selectedBranch || emp.branch === selectedBranch;
    const matchesNationality = !selectedNationality || emp.nationality === selectedNationality;
    const matchesStatus = !selectedStatus || emp.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesBranch && matchesNationality && matchesStatus;
  });

  const getGrossSalary = (emp: Employee) =>
    emp.basicSalary + emp.housingAllowance + emp.transportAllowance + emp.otherAllowances;

  const getStatusBadge = (status: Employee['status']) => {
    const variants: Record<Employee['status'], 'success' | 'warning' | 'info' | 'default'> = {
      ACTIVE: 'success',
      ON_LEAVE: 'info',
      PROBATION: 'warning',
      TERMINATED: 'error',
      RESIGNED: 'default',
    };
    return <Badge variant={variants[status]}>{t.form[status.toLowerCase()] || status}</Badge>;
  };

  const getNationalityBadge = (nationality: Employee['nationality']) => {
    return (
      <Badge variant={nationality === 'SAUDI' ? 'success' : 'info'}>
        {nationality === 'SAUDI' ? tc('saudi') : tc('expat')}
      </Badge>
    );
  };

  const getGosiStatusBadge = (status: Employee['gosiStatus']) => {
    const variants: Record<Employee['gosiStatus'], 'success' | 'warning' | 'info'> = {
      ACTIVE: 'success',
      INACTIVE: 'error',
      PENDING: 'warning',
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>
        <Button onClick={() => setAddDrawerOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t.addEmployee}
        </Button>
      </div>

      {/* Filters & Search */}
      <Card className="card-jisr">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <Input
                placeholder={tc('search')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder={t.filters.allDepartments} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder={t.filters.allLocations} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Locations</SelectItem>
                  {branches.map((branch) => (
                    <SelectItem key={branch} value={branch}>{branch}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedNationality} onValueChange={setSelectedNationality}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder={t.filters.allNationalities} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  {nationalities.map((nat) => (
                    <SelectItem key={nat.value} value={nat.value}>{nat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder={t.filters.allStatuses} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  {statuses.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="icon" onClick={() => setShowFilters(!showFilters)}>
                <Filter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Download className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Upload className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Employee Table */}
      <Card className="card-jisr">
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">{tc('name')}</TableHead>
                  <TableHead>{t.employeeId}</TableHead>
                  <TableHead>{t.jobTitle}</TableHead>
                  <TableHead>{t.department}</TableHead>
                  <TableHead>{t.branch}</TableHead>
                  <TableHead className="hidden md:table-cell">{t.nationality}</TableHead>
                  <TableHead className="hidden lg:table-cell">{t.nationalId} / {t.iqamaNumber}</TableHead>
                  <TableHead className="hidden lg:table-cell">{t.gosiStatus}</TableHead>
                  <TableHead className="text-right">{t.monthlyPackage}</TableHead>
                  <TableHead className="w-32">{tc('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.map((emp) => (
                  <TableRow key={emp.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={emp.avatarUrl} alt={emp.firstNameEn} />
                          <AvatarFallback>{getInitials(emp.firstNameEn, emp.firstNameAr)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{emp.firstNameEn} {emp.lastNameEn}</p>
                          <p className="text-xs text-muted-foreground">{emp.firstNameAr} {emp.lastNameAr}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{emp.employeeNumber}</TableCell>
                    <TableCell>
                      <p>{emp.positionEn}</p>
                      <p className="text-xs text-muted-foreground">{emp.positionAr}</p>
                    </TableCell>
                    <TableCell>{emp.department}</TableCell>
                    <TableCell>{emp.branch}</TableCell>
                    <TableCell className="hidden md:table-cell">{getNationalityBadge(emp.nationality)}</TableCell>
                    <TableCell className="hidden lg:table-cell font-mono text-sm">
                      {emp.nationalId || emp.iqamaNumber || '-'}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{getGosiStatusBadge(emp.gosiStatus)}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(getGrossSalary(emp))}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <a href={`/employees/${emp.id}`}><Eye className="mr-2 h-4 w-4" />{tc('view')}</a>
                          </DropdownMenuItem>
                          <DropdownMenuItem><Edit className="mr-2 h-4 w-4" />{tc('edit')}</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />{tc('delete')}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredEmployees.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No employees found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredEmployees.length} of {mockEmployees.length} employees
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled><ChevronDown className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" disabled><ChevronDown className="h-4 w-4" /></Button>
        </div>
      </div>

      {/* Add Employee Drawer */}
      {addDrawerOpen && (
        <AddEmployeeDrawer onClose={() => setAddDrawerOpen(false)} />
      )}
    </div>
  );
}

function AddEmployeeDrawer({ onClose }: { onClose: () => void }) {
  const t = useTranslations('employees');
  const tc = useTranslations('common');
  const [step, setStep] = useState(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-slate-900 shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-900">
          <h2 className="text-lg font-semibold">{t.addEmployee} - Step {step} of 3</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="p-6">
          {step === 1 && <PersonalInfoStep onNext={() => setStep(2)} onBack={onClose} />}
          {step === 2 && <LegalInfoStep onNext={() => setStep(3)} onBack={() => setStep(1)} />}
          {step === 3 && <CompensationStep onSubmit={() => { onClose(); setStep(1); }} onBack={() => setStep(2)} />}
        </div>
      </div>
    </div>
  );
}

function PersonalInfoStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">{t.form.personalInfo}</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <Input label={t.form.firstNameEn} placeholder="John" />
        <Input label={t.form.lastNameEn} placeholder="Doe" />
        <Input label={t.form.firstNameAr} placeholder="جون" />
        <Input label={t.form.lastNameAr} placeholder="دو" />
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Select>
          <SelectTrigger><SelectValue placeholder={t.form.gender} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="MALE">{t.form.male}</SelectItem>
            <SelectItem value="FEMALE">{t.form.female}</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger><SelectValue placeholder={t.form.maritalStatus} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="SINGLE">{t.form.single}</SelectItem>
            <SelectItem value="MARRIED">{t.form.married}</SelectItem>
            <SelectItem value="DIVORCED">{t.form.divorced}</SelectItem>
            <SelectItem value="WIDOWED">{t.form.widowed}</SelectItem>
          </SelectContent>
        </Select>
        <Input label={t.form.religion} placeholder="Muslim" />
        <Input label={t.form.dateOfBirth} type="date" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Input label={t.form.mobileNumber} placeholder="+966501234567" />
        <Input label={t.form.personalEmail} type="email" placeholder="john@doe.com" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Input label={t.form.emergencyContactName} placeholder="Emergency Contact" />
        <Input label={t.form.emergencyContactPhone} placeholder="+966501234568" />
        <Input label={t.form.emergencyContactRelation} placeholder="Father/Spouse" />
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onBack}>{tc('cancel')}</Button>
        <Button onClick={onNext}>{tc('next')}</Button>
      </div>
    </div>
  );
}

function LegalInfoStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">{t.form.saudiLegal}</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <Select>
          <SelectTrigger><SelectValue placeholder={t.form.nationality} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="SAUDI">{tc('saudi')}</SelectItem>
            <SelectItem value="EXPAT">{tc('expat')}</SelectItem>
          </SelectContent>
        </Select>
        <Input label={t.form.nationalId} placeholder="1012345678" />
        <Input label={t.form.iqamaNumber} placeholder="2156789012" />
        <Input label={t.form.iqamaIssueDate} type="date" />
        <Input label={t.form.iqamaExpiryDate} type="date" />
        <Input label={t.form.borderNumber} placeholder="1234567890" />
        <Input label={t.form.passportNumber} placeholder="A1234567" />
        <Input label={t.form.passportExpiryDate} type="date" />
        <Input label={t.form.passportIssueCountry} placeholder="Saudi Arabia" />
        <Input label={t.form.sponsorName} placeholder="Company Name" />
        <Input label={t.form.gosiNumber} placeholder="123456789012" />
        <div className="flex items-center gap-2">
          <input type="checkbox" id="gosiApplicable" className="h-4 w-4" defaultChecked />
          <label htmlFor="gosiApplicable" className="text-sm">{t.form.gosiApplicable}</label>
        </div>
        <Input label={t.form.qiwaContractId} placeholder="QIWA-EMP-001" />
        <Input label={t.form.qiwaContractStatus} placeholder="ACTIVE" />
        <Input label={t.form.muqeemStatus} placeholder="ACTIVE" />
        <Input label={t.form.visaNumber} placeholder="VISA-2022-001234" />
        <Input label={t.form.visaExpiryDate} type="date" />
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onBack}>{tc('back')}</Button>
        <Button onClick={onNext}>{tc('next')}</Button>
      </div>
    </div>
  );
}

function CompensationStep({ onSubmit, onBack }: { onSubmit: () => void; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">{t.form.compensation}</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <Select>
          <SelectTrigger><SelectValue placeholder={t.form.contractType} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="UNLIMITED">{t.form.unlimited}</SelectItem>
            <SelectItem value="FIXED_TERM">{t.form.fixedTerm}</SelectItem>
          </SelectContent>
        </Select>
        <Input label={t.form.joinDate} type="date" />
        <Input label={t.form.probationEndDate} type="date" />
        <Input label={t.form.contractEndDate} type="date" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Input label={t.form.positionEn} placeholder="Software Engineer" />
        <Input label={t.form.positionAr} placeholder="مهندس برمجيات" />
      </div>
      <Input label={t.form.gradeLevel} type="number" placeholder="1" />
      <div className="grid gap-4 md:grid-cols-4">
        <Input label={t.form.basicSalary} type="number" placeholder="10000" />
        <Input label={t.form.housingAllowance} type="number" placeholder="3000" />
        <Input label={t.form.transportAllowance} type="number" placeholder="1000" />
        <Input label={t.form.otherAllowances} type="number" placeholder="500" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Select>
          <SelectTrigger><SelectValue placeholder={t.form.bankName} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="AL_RAJHI">Al Rajhi</SelectItem>
            <SelectItem value="SNB">SNB</SelectItem>
            <SelectItem value="RIYAD_BANK">Riyad Bank</SelectItem>
            <SelectItem value="SABB">SABB</SelectItem>
            <SelectItem value="ALINMA">Alinma</SelectItem>
            <SelectItem value="OTHER">Other</SelectItem>
          </SelectContent>
        </Select>
        <Input label={t.form.iban} placeholder="SA0380000000608010167519" />
        <Input label={t.form.accountHolderName} placeholder="John Doe" />
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onBack}>{tc('back')}</Button>
        <Button onClick={onSubmit}>{tc('save')}</Button>
      </div>
    </div>
  );
}