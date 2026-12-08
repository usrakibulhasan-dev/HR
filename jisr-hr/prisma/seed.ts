import { PrismaClient, Nationality, Gender, MaritalStatus, ContractType, EmploymentStatus, IqamaStatus, LeaveType, LeaveStatus, PayrollStatus, BankName, TerminationReason } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed for TALAI AL-FOLATH...');

  // ============================================
  // COMPANY SETUP
  // ============================================
  const company = await prisma.company.upsert({
    where: { commercialRegNo: '2050046789' }, // Placeholder - update with actual CR
    update: {},
    create: {
      nameEn: 'TALAI AL-FOLATH FOR MANUFACTURING CO.',
      nameAr: 'شركة طلائع الفولاذ للتصنيع',
      commercialRegNo: '2050046789',
      unifiedNumber: '7001234567',
      gosiNumber: '12345678',
      mudadCompanyId: 'MUDAD-2050046789',
      qiwaCompanyId: 'QIWA-2050046789',
      addressEn: 'Industrial City, Dammam',
      addressAr: 'المدينة الصناعية، الدمام',
      city: 'Dammam',
      phone: '+966138123456',
      email: 'hr@talai.com.sa',
      primaryColor: '#1E3A8A',
      secondaryColor: '#0D9488',
    },
  });

  console.log('✅ Company created:', company.nameEn);

  // ============================================
  // BRANCHES
  // ============================================
  const mainBranch = await prisma.branch.upsert({
    where: { id: 'branch-main' },
    update: {},
    create: {
      id: 'branch-main',
      nameEn: 'Main Facility - Dammam',
      nameAr: 'المصنع الرئيسي - الدمام',
      code: 'MAIN-DMM',
      addressEn: 'Industrial City, Dammam 32241',
      addressAr: 'المدينة الصناعية، الدمام 32241',
      city: 'Dammam',
      phone: '+966138123456',
      email: 'hr@talai.com.sa',
      isHeadquarters: true,
      companyId: company.id,
    },
  });

  console.log('✅ Branch created:', mainBranch.nameEn);

  // ============================================
  // DEPARTMENTS (from actual data)
  // ============================================
  const deptNames = [
    { nameEn: 'Quality', nameAr: 'الجودة', code: 'QLTY' },
    { nameEn: 'HO Office', nameAr: 'مكتب الإدارة العليا', code: 'HO' },
    { nameEn: 'Cut & Bend', nameAr: 'القص والثني', code: 'CUTBEND' },
    { nameEn: 'Factory Office', nameAr: 'مكتب المصنع', code: 'FCTYOFF' },
    { nameEn: 'Drawline', nameAr: 'سحب الأسلاك', code: 'DRAWLINE' },
    { nameEn: 'Maintenance', nameAr: 'الصيانة', code: 'MAINT' },
    { nameEn: 'Driver', nameAr: 'السائقين', code: 'DRIVER' },
  ];

  const departments = await Promise.all(
    deptNames.map((d, i) =>
      prisma.department.upsert({
        where: { id: `dept-${d.code.toLowerCase()}` },
        update: {},
        create: {
          id: `dept-${d.code.toLowerCase()}`,
          nameEn: d.nameEn,
          nameAr: d.nameAr,
          code: d.code,
          companyId: company.id,
          branchId: mainBranch.id,
        },
      })
    )
  );

  console.log('✅ Departments created:', departments.length);

  // Map department names to IDs
  const deptMap: Record<string, string> = {};
  departments.forEach(d => {
    deptMap[d.nameEn] = d.id;
  });

  // ============================================
  // LEAVE POLICIES (Saudi Labor Law Compliant)
  // ============================================
  const leavePolicies = await Promise.all([
    prisma.leavePolicy.upsert({
      where: { id: 'leave-annual' },
      update: {},
      create: {
        id: 'leave-annual',
        nameEn: 'Annual Leave',
        nameAr: 'إجازة سنوية',
        companyId: company.id,
        leaveType: LeaveType.ANNUAL,
        annualDaysLessThan5Years: 21,
        annualDays5YearsOrMore: 30,
        carryForwardMaxDays: 30,
        requiresApproval: true,
        approvalLevels: 2,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-sick' },
      update: {},
      create: {
        id: 'leave-sick',
        nameEn: 'Sick Leave',
        nameAr: 'إجازة مرضية',
        companyId: company.id,
        leaveType: LeaveType.SICK,
        sickLeaveFullPayDays: 30,
        sickLeaveHalfPayDays: 60,
        sickLeaveUnpaidDays: 30,
        requiresApproval: true,
        approvalLevels: 1,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-hajj' },
      update: {},
      create: {
        id: 'leave-hajj',
        nameEn: 'Hajj Leave',
        nameAr: 'إجازة حج',
        companyId: company.id,
        leaveType: LeaveType.HAJJ,
        hajjLeaveDays: 15,
        requiresApproval: true,
        approvalLevels: 2,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-marriage' },
      update: {},
      create: {
        id: 'leave-marriage',
        nameEn: 'Marriage Leave',
        nameAr: 'إجازة زواج',
        companyId: company.id,
        leaveType: LeaveType.MARRIAGE,
        marriageLeaveDays: 5,
        requiresApproval: true,
        approvalLevels: 1,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-paternity' },
      update: {},
      create: {
        id: 'leave-paternity',
        nameEn: 'Paternity Leave',
        nameAr: 'إجازة أبوة',
        companyId: company.id,
        leaveType: LeaveType.PATERNITY,
        paternityLeaveDays: 3,
        requiresApproval: true,
        approvalLevels: 1,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-bereavement' },
      update: {},
      create: {
        id: 'leave-bereavement',
        nameEn: 'Bereavement Leave',
        nameAr: 'إجازة وفاة قريب',
        companyId: company.id,
        leaveType: LeaveType.BEREAVEMENT,
        bereavementLeaveDays: 5,
        requiresApproval: true,
        approvalLevels: 1,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-maternity' },
      update: {},
      create: {
        id: 'leave-maternity',
        nameEn: 'Maternity Leave',
        nameAr: 'إجازة أمومة',
        companyId: company.id,
        leaveType: LeaveType.MATERNITY,
        maternityLeaveWeeks: 10,
        requiresApproval: true,
        approvalLevels: 2,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-unpaid' },
      update: {},
      create: {
        id: 'leave-unpaid',
        nameEn: 'Unpaid Leave',
        nameAr: 'إجازة بدون راتب',
        companyId: company.id,
        leaveType: LeaveType.UNPAID,
        requiresApproval: true,
        approvalLevels: 2,
      },
    }),
    prisma.leavePolicy.upsert({
      where: { id: 'leave-emergency' },
      update: {},
      create: {
        id: 'leave-emergency',
        nameEn: 'Emergency Leave',
        nameAr: 'إجازة طارئة',
        companyId: company.id,
        leaveType: LeaveType.EMERGENCY,
        requiresApproval: true,
        approvalLevels: 1,
      },
    }),
  ]);

  console.log('✅ Leave policies created:', leavePolicies.length);

  // ============================================
  // SHIFTS
  // ============================================
  const shifts = await Promise.all([
    prisma.shift.upsert({
      where: { id: 'shift-morning' },
      update: {},
      create: {
        id: 'shift-morning',
        nameEn: 'Morning Shift',
        nameAr: 'وردية صباحية',
        code: 'MORNING',
        companyId: company.id,
        startTime: '07:00',
        endTime: '16:00',
        breakDuration: 60,
        workingDays: [1, 2, 3, 4, 5], // Sun-Thu
        isRamadanShift: false,
      },
    }),
    prisma.shift.upsert({
      where: { id: 'shift-morning-ramadan' },
      update: {},
      create: {
        id: 'shift-morning-ramadan',
        nameEn: 'Morning Shift (Ramadan)',
        nameAr: 'وردية صباحية (رمضان)',
        code: 'MORNING-RAM',
        companyId: company.id,
        startTime: '08:00',
        endTime: '14:00',
        breakDuration: 30,
        workingDays: [1, 2, 3, 4, 5],
        isRamadanShift: true,
        ramadanStartTime: '08:00',
        ramadanEndTime: '14:00',
        ramadanBreakDuration: 30,
      },
    }),
    prisma.shift.upsert({
      where: { id: 'shift-factory-a' },
      update: {},
      create: {
        id: 'shift-factory-a',
        nameEn: 'Factory Shift A',
        nameAr: 'وردية مصنع أ',
        code: 'FACT-A',
        companyId: company.id,
        startTime: '06:00',
        endTime: '14:00',
        breakDuration: 45,
        workingDays: [1, 2, 3, 4, 5, 6],
        isRamadanShift: false,
      },
    }),
    prisma.shift.upsert({
      where: { id: 'shift-factory-b' },
      update: {},
      create: {
        id: 'shift-factory-b',
        nameEn: 'Factory Shift B',
        nameAr: 'وردية مصنع ب',
        code: 'FACT-B',
        companyId: company.id,
        startTime: '14:00',
        endTime: '22:00',
        breakDuration: 45,
        workingDays: [1, 2, 3, 4, 5, 6],
        isRamadanShift: false,
      },
    }),
    prisma.shift.upsert({
      where: { id: 'shift-factory-c' },
      update: {},
      create: {
        id: 'shift-factory-c',
        nameEn: 'Factory Shift C (Night)',
        nameAr: 'وردية مصنع ج (ليلية)',
        code: 'FACT-C',
        companyId: company.id,
        startTime: '22:00',
        endTime: '06:00',
        breakDuration: 45,
        workingDays: [1, 2, 3, 4, 5, 6],
        isRamadanShift: false,
      },
    }),
  ]);

  console.log('✅ Shifts created:', shifts.length);

  // ============================================
  // NATIONALITY MAPPING
  // ============================================
  const nationalityMap: Record<string, Nationality> = {
    'Saudi': Nationality.SAUDI,
    'Filipino': Nationality.EXPAT,
    'Bangladesh': Nationality.EXPAT,
    'India': Nationality.EXPAT,
    'JORDON': Nationality.EXPAT,
    'Yemen': Nationality.EXPAT,
    'Nepal': Nationality.EXPAT,
    'Pakistan': Nationality.EXPAT,
    'Palestine': Nationality.EXPAT,
    'Egypt': Nationality.EXPAT,
    'Bahrain': Nationality.EXPAT,
    'Sri Lanka': Nationality.EXPAT,
    'PAKISTAN': Nationality.EXPAT, // Handle case variation
  };

  // Bank mapping for different nationalities
  const bankMap: Record<string, BankName> = {
    'Saudi': BankName.AL_RAJHI,
    'Filipino': BankName.AL_RAJHI,
    'Bangladesh': BankName.AL_RAJHI,
    'India': BankName.SNB,
    'JORDON': BankName.RIYAD_BANK,
    'Yemen': BankName.SABB,
    'Nepal': BankName.ALINMA,
    'Pakistan': BankName.BANK_AL_BILAD,
    'Palestine': BankName.ARAB_NATIONAL_BANK,
    'Egypt': BankName.SAUDI_INVESTMENT_BANK,
    'Bahrain': BankName.BANK_AL_JAZIRA,
    'Sri Lanka': BankName.OTHER,
    'PAKISTAN': BankName.BANK_AL_BILAD,
  };

  // Generate IBAN for each employee (placeholder pattern)
  const generateIBAN = (idNum: string, nationality: string): string => {
    const bankPrefixes: Record<string, string> = {
      'Saudi': 'SA0380000000608010167519',
      'Filipino': 'SA5810000023456789012345',
      'Bangladesh': 'SA4620000001234567890123',
      'India': 'SA7105000067890123456789',
      'JORDON': 'SA6440000001234567890123',
      'Yemen': 'SA8615000001234567890123',
      'Nepal': 'SA6950000001234567890123',
      'Pakistan': 'SA4760000001234567890123',
      'Palestine': 'SA2535000001234567890123',
      'Egypt': 'SA8996000001234567890123',
      'Bahrain': 'SA1380000001234567890123',
      'Sri Lanka': 'SA0380000001234567890124',
      'PAKISTAN': 'SA4760000001234567890123',
    };
    const base = bankPrefixes[nationality] || 'SA0380000000608010167519';
    // Modify last 4 digits based on ID
    const suffix = idNum.padStart(4, '0').slice(-4);
    return base.slice(0, -4) + suffix;
  };

  // ============================================
  // EMPLOYEE DATA (185 employees from provided dataset)
  // ============================================
  const rawEmployees = [
    { sl: 1, nationality: 'Saudi', name: 'HUSSAIN MUSA HOMAILI', idNo: '7', department: 'Quality' },
    { sl: 2, nationality: 'Saudi', name: 'BANDAR MOHAMMED JAFARI', idNo: '8', department: 'HO Office' },
    { sl: 3, nationality: 'Filipino', name: 'RUEL JR MANATAD YLANAN', idNo: '9', department: 'Cut & Bend' },
    { sl: 4, nationality: 'Filipino', name: 'REYLAN  APILAR YLANAN', idNo: '10', department: 'Cut & Bend' },
    { sl: 5, nationality: 'Filipino', name: 'EUSEBIO TRASARES DITA', idNo: '11', department: 'Cut & Bend' },
    { sl: 6, nationality: 'Filipino', name: 'JAMES LEIZTER DAYAGAANON', idNo: '12', department: 'Factory Office' },
    { sl: 7, nationality: 'Filipino', name: 'ERCEL TRASARES DITA', idNo: '15', department: 'Cut & Bend' },
    { sl: 8, nationality: 'Bangladesh', name: 'MOHAMMED HARUN', idNo: '21', department: 'Cut & Bend' },
    { sl: 9, nationality: 'Bangladesh', name: 'MOHAMMED MASHUD SHIKDAR', idNo: '22', department: 'Cut & Bend' },
    { sl: 10, nationality: 'Bangladesh', name: 'LIAKAT SHAHAJ', idNo: '23', department: 'Drawline' },
    { sl: 11, nationality: 'Bangladesh', name: 'FARUK MD LOKMAN', idNo: '24', department: 'Cut & Bend' },
    { sl: 12, nationality: 'Bangladesh', name: 'MIAH MOHAMMED JALAL', idNo: '26', department: 'Cut & Bend' },
    { sl: 13, nationality: 'Bangladesh', name: 'AMIN ROHUL', idNo: '27', department: 'Cut & Bend' },
    { sl: 14, nationality: 'Bangladesh', name: 'MOTTALIB MOHD ABUL', idNo: '28', department: 'Drawline' },
    { sl: 15, nationality: 'Bangladesh', name: 'RAKIB MIAH ADBULSATTAR', idNo: '32', department: 'Drawline' },
    { sl: 16, nationality: 'Bangladesh', name: 'OMAR FARUK', idNo: '35', department: 'Cut & Bend' },
    { sl: 17, nationality: 'India', name: 'HABIBULLAH MOHAMMED', idNo: '37', department: 'HO Office' },
    { sl: 18, nationality: 'Filipino', name: 'REMAR ARELLANO', idNo: '38', department: 'Factory Office' },
    { sl: 19, nationality: 'Bangladesh', name: 'AHDUL BAKKAR MOHOLDAR', idNo: '40', department: 'Cut & Bend' },
    { sl: 20, nationality: 'Bangladesh', name: 'JISAN HUSSAIN', idNo: '41', department: 'Drawline' },
    { sl: 21, nationality: 'Filipino', name: 'RONALD ESPAROS', idNo: '42', department: 'Cut & Bend' },
    { sl: 22, nationality: 'Filipino', name: 'MENDOZA DOMINADOR', idNo: '43', department: 'Cut & Bend' },
    { sl: 23, nationality: 'Bangladesh', name: 'MD NOMAN', idNo: '46', department: 'Cut & Bend' },
    { sl: 24, nationality: 'Bangladesh', name: 'BASSU MOHAMMED NUSU', idNo: '48', department: 'Cut & Bend' },
    { sl: 25, nationality: 'India', name: 'MOHAMMED IBRAHIM MALIK', idNo: '50', department: 'Maintenance' },
    { sl: 26, nationality: 'India', name: 'SHEIK RAFI HAFEER', idNo: '51', department: 'Cut & Bend' },
    { sl: 27, nationality: 'India', name: 'JIJO KALLIVALAPPLI', idNo: '52', department: 'Maintenance' },
    { sl: 28, nationality: 'India', name: 'LIYAKHAT ALI', idNo: '54', department: 'HO Office' },
    { sl: 29, nationality: 'JORDON', name: 'SALEH ADEEB AL FAQEEH', idNo: '55', department: 'Factory Office' },
    { sl: 30, nationality: 'Yemen', name: 'MOHAMMED ABID BADWAI', idNo: '56', department: 'Cut & Bend' },
    { sl: 31, nationality: 'India', name: 'AMMAR SHAREEF', idNo: '61', department: 'Cut & Bend' },
    { sl: 32, nationality: 'India', name: 'MOHAMMED HALEEM', idNo: '74', department: 'Cut & Bend' },
    { sl: 33, nationality: 'India', name: 'MOHAMMED ISTEYAQUE ANSARI', idNo: '76', department: 'Cut & Bend' },
    { sl: 34, nationality: 'India', name: 'MOHAMMED AEIR HUSSAIN', idNo: '77', department: 'Cut & Bend' },
    { sl: 35, nationality: 'Filipino', name: 'james lipit  Juacalla', idNo: '78', department: 'Factory Office' },
    { sl: 36, nationality: 'Filipino', name: 'Jorgen Abisit Amar', idNo: '79', department: 'Drawline' },
    { sl: 37, nationality: 'Filipino', name: 'Melecio Jr Caalimlim Centeno', idNo: '80', department: 'Quality' },
    { sl: 38, nationality: 'Filipino', name: 'Domer Dela Cruz Bautista', idNo: '81', department: 'Cut & Bend' },
    { sl: 39, nationality: 'Nepal', name: 'Mohammed Aasin Miya', idNo: '84', department: 'Drawline' },
    { sl: 40, nationality: 'Nepal', name: 'Matiful Sheik', idNo: '85', department: 'Drawline' },
    { sl: 41, nationality: 'Nepal', name: 'Dipak  Bahader', idNo: '86', department: 'Cut & Bend' },
    { sl: 42, nationality: 'Bangladesh', name: 'MD Rajib Hossain', idNo: '89', department: 'Cut & Bend' },
    { sl: 43, nationality: 'India', name: 'JUDAS TADEU GOMES', idNo: '95', department: 'Drawline' },
    { sl: 44, nationality: 'Saudi', name: 'SULTAN MOHAMMED ALZAHRANI', idNo: '97', department: 'Quality' },
    { sl: 45, nationality: 'Bangladesh', name: 'HOSSEN MD JOBAYER', idNo: '102', department: 'Cut & Bend' },
    { sl: 46, nationality: 'Filipino', name: 'CARLOS AL PAUL FRANCIS REYES', idNo: '109', department: 'Cut & Bend' },
    { sl: 47, nationality: 'India', name: 'MAMMIKKANTE VEETTIL ABDUL JALEEL', idNo: '110', department: 'Drawline' },
    { sl: 48, nationality: 'Pakistan', name: 'ABDU HAMAD', idNo: '112', department: 'Maintenance' },
    { sl: 49, nationality: 'India', name: 'RAMEES AHMED AHMED', idNo: '114', department: 'HO Office' },
    { sl: 50, nationality: 'Bangladesh', name: 'SHAHADAT HOSSAIN PRANTO', idNo: '119', department: 'Drawline' },
    { sl: 51, nationality: 'Nepal', name: 'DHANIK  LAL YADAV', idNo: '121', department: 'Drawline' },
    { sl: 52, nationality: 'Nepal', name: 'DEV NARAYAN DAS', idNo: '122', department: 'Cut & Bend' },
    { sl: 53, nationality: 'Nepal', name: 'DHANIK LAL YADAV', idNo: '123', department: 'Cut & Bend' },
    { sl: 54, nationality: 'Pakistan', name: 'HAMZA AHMED INAYAT UR RAHMAN', idNo: '124', department: 'HO Office' },
    { sl: 55, nationality: 'India', name: 'JABER MOHAMMED SHAIKH', idNo: '125', department: 'Cut & Bend' },
    { sl: 56, nationality: 'Filipino', name: 'HADJI RUMAGUERA LIMBAGA', idNo: '126', department: 'Cut & Bend' },
    { sl: 57, nationality: 'Saudi', name: 'FARES YASSER BADKOOK', idNo: '128', department: 'HO Office' },
    { sl: 58, nationality: 'Pakistan', name: 'USMAN  WAHEED JAMIL', idNo: '133', department: 'Maintenance' },
    { sl: 59, nationality: 'India', name: 'MD SHAHADUUT HOSEN', idNo: '141', department: 'Drawline' },
    { sl: 60, nationality: 'Palestine', name: 'OMAR ABU DHAIS', idNo: '147', department: 'HO Office' },
    { sl: 61, nationality: 'Yemen', name: 'BASSEM SHABAN BN HUMAYDAN', idNo: '148', department: 'HO Office' },
    { sl: 62, nationality: 'Pakistan', name: 'MEHRAN YOUSAF MOHAMMED', idNo: '151', department: 'Driver' },
    { sl: 63, nationality: 'Bangladesh', name: 'SHAHADAT HOSEN', idNo: '152', department: 'Drawline' },
    { sl: 64, nationality: 'Pakistan', name: 'TAUQEER SAEED', idNo: '153', department: 'Factory Office' },
    { sl: 65, nationality: 'Bangladesh', name: 'MD TARIQUL ISLAM', idNo: '168', department: 'Drawline' },
    { sl: 66, nationality: 'Bangladesh', name: 'MOHAMMED SADDAM HOSSAIN', idNo: '169', department: 'Cut & Bend' },
    { sl: 67, nationality: 'Bangladesh', name: 'MD KAWSAR ALI', idNo: '170', department: 'Cut & Bend' },
    { sl: 68, nationality: 'Egypt', name: 'ELBARAA MOHAMED AHMED MOSTAFA', idNo: '177', department: 'HO Office' },
    { sl: 69, nationality: 'Egypt', name: 'NADER ELSAYED IBRAHIM MOHAMED', idNo: '178', department: 'HO Office' },
    { sl: 70, nationality: 'Bangladesh', name: 'MD SAQAR ISLAM', idNo: '181', department: 'Cut & Bend' },
    { sl: 71, nationality: 'Bangladesh', name: 'SAIFUL ISLAM', idNo: '184', department: 'Drawline' },
    { sl: 72, nationality: 'India', name: 'MD NAFEES ANWAR', idNo: '185', department: 'Drawline' },
    { sl: 73, nationality: 'Bangladesh', name: 'BELAYET  HOSSAIN', idNo: '187', department: 'Drawline' },
    { sl: 74, nationality: 'Bangladesh', name: 'MD BASIR UDDIN', idNo: '189', department: 'Cut & Bend' },
    { sl: 75, nationality: 'Pakistan', name: 'MAJED KHAN AMBARAS KHAN', idNo: '191', department: 'Drawline' },
    { sl: 76, nationality: 'Bangladesh', name: 'MD GOLAM KIBRIA', idNo: '196', department: 'Cut & Bend' },
    { sl: 77, nationality: 'Bangladesh', name: 'MD REDAY MIAH', idNo: '199', department: 'Drawline' },
    { sl: 78, nationality: 'Yemen', name: 'MOHAMMED MAHMOUD QAID ALI', idNo: '200', department: 'Drawline' },
    { sl: 79, nationality: 'Bangladesh', name: 'MD AZIZ RAHMAN', idNo: '201', department: 'Drawline' },
    { sl: 80, nationality: 'Bangladesh', name: 'MD ABDUL AZIZ', idNo: '202', department: 'Drawline' },
    { sl: 81, nationality: 'Yemen', name: 'KHALED MOHAMEED ABO AL GHAITH SHUAIL', idNo: '204', department: 'Cut & Bend' },
    { sl: 82, nationality: 'Yemen', name: 'SHAWQI ABDULLAH MOHAMMED ALI', idNo: '205', department: 'Cut & Bend' },
    { sl: 83, nationality: 'Pakistan', name: 'USMAN YOUSAF', idNo: '208', department: 'Driver' },
    { sl: 84, nationality: 'Yemen', name: 'ESMAIL SUDARE ALI MUSAWA', idNo: '214', department: 'Cut & Bend' },
    { sl: 85, nationality: 'Bangladesh', name: 'HASIBUR RAHMAN', idNo: '224', department: 'Drawline' },
    { sl: 86, nationality: 'Bangladesh', name: 'MD RAHUL AMIN', idNo: '225', department: 'Drawline' },
    { sl: 87, nationality: 'Bangladesh', name: 'MARUF BHUIYEN', idNo: '226', department: 'Cut & Bend' },
    { sl: 88, nationality: 'Bangladesh', name: 'RAJIB MIYA', idNo: '229', department: 'Cut & Bend' },
    { sl: 89, nationality: 'Yemen', name: 'MOHAMMED AHMED SHAAM', idNo: '230', department: 'Cut & Bend' },
    { sl: 90, nationality: 'India', name: 'MOHAMMED KHALED MALIK', idNo: '231', department: 'Cut & Bend' },
    { sl: 91, nationality: 'Pakistan', name: 'MOHAMMED IRFAN NAZIK', idNo: '236', department: 'Factory Office' },
    { sl: 92, nationality: 'India', name: 'BASHER BASHER MOHAMMED', idNo: '237', department: 'Drawline' },
    { sl: 93, nationality: 'Palestine', name: 'TARIQ BASSAM ABU SULTAN', idNo: '239', department: 'HO Office' },
    { sl: 94, nationality: 'India', name: 'MANSOUR MUKHTAR KHAN', idNo: '241', department: 'HO Office' },
    { sl: 95, nationality: 'Bangladesh', name: 'MD SHAFIQUL ISLAM', idNo: '243', department: 'Cut & Bend' },
    { sl: 96, nationality: 'India', name: 'MOHAMMED JABIR ABDUL LATEEF', idNo: '245', department: 'Cut & Bend' },
    { sl: 97, nationality: 'Bangladesh', name: 'MD ASHIQ URHMAN', idNo: '247', department: 'Cut & Bend' },
    { sl: 98, nationality: 'Bangladesh', name: 'OSMAN GONI SUJON', idNo: '248', department: 'Cut & Bend' },
    { sl: 99, nationality: 'Pakistan', name: 'RAZIM GHANI', idNo: '249', department: 'Factory Office' },
    { sl: 100, nationality: 'Bangladesh', name: 'MD INTAJUL  HOK', idNo: '252', department: 'Cut & Bend' },
    { sl: 101, nationality: 'Pakistan', name: 'AHMED ABDULSALAM ABDULQALUQ', idNo: '253', department: 'HO Office' },
    { sl: 102, nationality: 'Yemen', name: 'AHMED ALI AHMED ALMASLAANI', idNo: '255', department: 'Cut & Bend' },
    { sl: 103, nationality: 'Bangladesh', name: 'MD MAHBUB HASAN', idNo: '259', department: 'Cut & Bend' },
    { sl: 104, nationality: 'Bangladesh', name: 'MD SHOHEL RANA', idNo: '260', department: 'Drawline' },
    { sl: 105, nationality: 'Bangladesh', name: 'ABDULLAH MIAH', idNo: '261', department: 'Drawline' },
    { sl: 106, nationality: 'Bangladesh', name: 'MD ABDUR ROBLTON', idNo: '262', department: 'Drawline' },
    { sl: 107, nationality: 'Bangladesh', name: 'RAFIQUL ISLAM', idNo: '263', department: 'Cut & Bend' },
    { sl: 108, nationality: 'Bangladesh', name: 'MD ABAD HOSSEN', idNo: '264', department: 'Drawline' },
    { sl: 109, nationality: 'Nepal', name: 'NEBENDRA MANDAL', idNo: '265', department: 'Cut & Bend' },
    { sl: 110, nationality: 'Bangladesh', name: 'MOHAMMED TASIF', idNo: '266', department: 'Cut & Bend' },
    { sl: 111, nationality: 'Pakistan', name: 'RIZWAN HUSSAIN MUNAWAR KHAN', idNo: '267', department: 'Driver' },
    { sl: 112, nationality: 'India', name: 'HASAN MUSTAFA YAQUB', idNo: '269', department: 'Cut & Bend' },
    { sl: 113, nationality: 'Pakistan', name: 'MD  ROHAN  NAEEM', idNo: '271', department: 'Quality' },
    { sl: 114, nationality: 'Egypt', name: 'MABROUK ELSAYED MABROUK ELSAYED', idNo: '272', department: 'Driver' },
    { sl: 115, nationality: 'Pakistan', name: 'NAVED HUSSAIN ASHIQ HUSSAIN', idNo: '273', department: 'Driver' },
    { sl: 116, nationality: 'India', name: 'AMBALAM MALYALAM', idNo: '280', department: 'Cut & Bend' },
    { sl: 117, nationality: 'Filipino', name: 'PEDRO JR CORONEL YUMOL', idNo: '281', department: 'Drawline' },
    { sl: 118, nationality: 'Egypt', name: 'AHMED HUSSAIN ABU ALFETOUH', idNo: '282', department: 'Factory Office' },
    { sl: 119, nationality: 'JORDON', name: 'TARIQ MOHAMMED SALEM ALBLIWI', idNo: '283', department: 'Factory Office' },
    { sl: 120, nationality: 'Pakistan', name: 'MOHAMMED KASHIF MOHAMMED ASLAM', idNo: '284', department: 'Cut & Bend' },
    { sl: 121, nationality: 'Pakistan', name: 'WAQAS AHMED IJAZ AHMED', idNo: '285', department: 'Drawline' },
    { sl: 122, nationality: 'Saudi', name: 'RAED BADER ABDULRAHMAN MUSAD', idNo: '287', department: 'Factory Office' },
    { sl: 123, nationality: 'Bangladesh', name: 'NAYEEM HASAN', idNo: '294', department: 'Cut & Bend' },
    { sl: 124, nationality: 'Egypt', name: 'HUSSAM AHMED MOSTAFA HUSSEIN', idNo: '295', department: 'Factory Office' },
    { sl: 125, nationality: 'Saudi', name: 'MANAF KHALED AHMED OWAIS', idNo: '296', department: 'HO Office' },
    { sl: 126, nationality: 'Yemen', name: 'TURKI ALI SHAYBI', idNo: '297', department: 'Quality' },
    { sl: 127, nationality: 'Pakistan', name: 'KASHIF NAVEED', idNo: '301', department: 'Drawline' },
    { sl: 128, nationality: 'Bangladesh', name: 'JAMIL AHMED MIAH', idNo: '302', department: 'Drawline' },
    { sl: 129, nationality: 'Bangladesh', name: 'MOHAMMED YASEN ', idNo: '303', department: 'Drawline' },
    { sl: 130, nationality: 'Saudi', name: 'RAID AL JEADANI', idNo: '307', department: 'Cut & Bend' },
    { sl: 131, nationality: 'Pakistan', name: 'RIZWAN SAFDAR', idNo: '311', department: 'Driver' },
    { sl: 132, nationality: 'Bangladesh', name: 'MD MUSUR UDDIN', idNo: '313', department: 'Drawline' },
    { sl: 133, nationality: 'Saudi', name: 'KHALED ASIRI', idNo: '320', department: 'Cut & Bend' },
    { sl: 134, nationality: 'Saudi', name: 'AHMED ALZUABI', idNo: '321', department: 'Cut & Bend' },
    { sl: 135, nationality: 'Saudi', name: 'ALI AHMED MOHAMMED ALAKHRASH', idNo: '322', department: 'Cut & Bend' },
    { sl: 136, nationality: 'Bahrain', name: 'Hana Samih Abdulaziz Ata', idNo: '332', department: 'HO Office' },
    { sl: 137, nationality: 'Saudi', name: 'Abdullah Suwayyid', idNo: '333', department: 'Quality' },
    { sl: 138, nationality: 'Saudi', name: 'Ali Haider Al-Amir', idNo: '335', department: 'Cut & Bend' },
    { sl: 139, nationality: 'Saudi', name: 'Hussein Mohammed Hussein Al-Hazmi', idNo: '336', department: 'Cut & Bend' },
    { sl: 140, nationality: 'Saudi', name: 'Saeed Mohammed Al-Mahdini', idNo: '337', department: 'Cut & Bend' },
    { sl: 141, nationality: 'Saudi', name: 'Obaid Ali Al-Mahdini', idNo: '338', department: 'Cut & Bend' },
    { sl: 142, nationality: 'Saudi', name: ' Faiz Abdulaziz Al-Saab', idNo: '341', department: 'Cut & Bend' },
    { sl: 143, nationality: 'Bangladesh', name: 'Emam Hussain', idNo: '342', department: 'Drawline' },
    { sl: 144, nationality: 'Saudi', name: 'Musa Hussein Hamami', idNo: '343', department: 'Cut & Bend' },
    { sl: 145, nationality: 'Pakistan', name: 'QASIM GHAFOOR', idNo: '345', department: 'Driver' },
    { sl: 146, nationality: 'Bangladesh', name: 'DEWAN TAMIM', idNo: '346', department: 'Drawline' },
    { sl: 147, nationality: 'Pakistan', name: 'TARIQ AMIN BACHA', idNo: '348', department: 'Cut & Bend' },
    { sl: 148, nationality: 'Saudi', name: 'MOUSA AWADH AL SAAB', idNo: '350', department: 'Cut & Bend' },
    { sl: 149, nationality: 'Saudi', name: ' HASSAN YAHYA AL JUBAYRI', idNo: '351', department: 'Cut & Bend' },
    { sl: 150, nationality: 'Bangladesh', name: 'MD TANWER HASSAN', idNo: '352', department: 'Cut & Bend' },
    { sl: 151, nationality: 'Pakistan', name: 'WAQAR AHMED DOST', idNo: '355', department: 'Drawline' },
    { sl: 152, nationality: 'Bangladesh', name: 'MAHEDI HASSAIN', idNo: '356', department: 'Cut & Bend' },
    { sl: 153, nationality: 'India', name: 'MUHAMMED ABUSAD', idNo: '357', department: 'Cut & Bend' },
    { sl: 154, nationality: 'Yemen', name: 'ABDUL GHANI YAHYA AL TOWAN', idNo: '358', department: 'Cut & Bend' },
    { sl: 155, nationality: 'Saudi', name: 'OMAR RAQBAN', idNo: '359', department: 'Cut & Bend' },
    { sl: 156, nationality: 'Bangladesh', name: 'MD NISAR', idNo: '362', department: 'Cut & Bend' },
    { sl: 157, nationality: 'Bangladesh', name: 'MOHAMMOD ALI', idNo: '363', department: 'Cut & Bend' },
    { sl: 158, nationality: 'Bangladesh', name: 'MD JONEL', idNo: '364', department: 'Cut & Bend' },
    { sl: 159, nationality: 'Bangladesh', name: 'MD SAHIN', idNo: '365', department: 'Drawline' },
    { sl: 160, nationality: 'Bangladesh', name: 'MD NAYAN', idNo: '366', department: 'Cut & Bend' },
    { sl: 161, nationality: 'Yemen', name: 'ALI KHADIM SHEBI', idNo: '367', department: 'Factory Office' },
    { sl: 162, nationality: 'Saudi', name: 'Yasser Ezzeldin Al-Muqri ', idNo: '368', department: 'Cut & Bend' },
    { sl: 163, nationality: 'Saudi', name: 'Mohammed Abdullah Al-Ghamdi ', idNo: '369', department: 'Cut & Bend' },
    { sl: 164, nationality: 'Saudi', name: 'Yousef Sulaiman Al-Harbi ', idNo: '370', department: 'Cut & Bend' },
    { sl: 165, nationality: 'Yemen', name: 'YAHYA ALI', idNo: '371', department: 'Driver' },
    { sl: 166, nationality: 'Pakistan', name: 'UMAIR SHAH', idNo: '372', department: 'Driver' },
    { sl: 167, nationality: 'Saudi', name: 'Ali Met\'eb Saeed ', idNo: '373', department: 'Cut & Bend' },
    { sl: 168, nationality: 'Bangladesh', name: 'MD Al Amin Miah', idNo: '375', department: 'Cut & Bend' },
    { sl: 169, nationality: 'Bangladesh', name: 'Yanur Rahman', idNo: '376', department: 'Cut & Bend' },
    { sl: 170, nationality: 'Bangladesh', name: 'Raku Sarkar', idNo: '377', department: 'Maintenance' },
    { sl: 171, nationality: 'Sri Lanka', name: 'NABIL MOHAMED ZUHIRI', idNo: '378', department: 'Factory Office' },
    { sl: 172, nationality: 'Bangladesh', name: 'MD ALAMIN', idNo: '380', department: 'Cut & Bend' },
    { sl: 173, nationality: 'Bangladesh', name: 'MOHAMMED BORHAN', idNo: '381', department: 'Drawline' },
    { sl: 174, nationality: 'Saudi', name: 'FERAS ABDULLAH ALHAMOUD', idNo: '383', department: 'HO Office' },
    { sl: 175, nationality: 'Saudi', name: 'ALI HADI ALSHAMARANI', idNo: '384', department: 'Cut & Bend' },
    { sl: 176, nationality: 'PAKISTAN', name: 'MOHD AHMED MOHD RIZWAN', idNo: '385', department: 'Drawline' },
    { sl: 177, nationality: 'Yemen', name: 'HASSAN MOHAMMED ABO-LAIL', idNo: '386', department: 'Cut & Bend' },
    { sl: 178, nationality: 'Bangladesh', name: 'Kamrul Islam', idNo: '1842', department: 'HO Office' },
    { sl: 179, nationality: 'Bangladesh', name: 'RAKIBUL HASAN', idNo: '1938', department: 'Factory Office' },
    { sl: 180, nationality: 'Bangladesh', name: 'Mohsen', idNo: '1022', department: 'HO Office' },
    { sl: 181, nationality: 'Pakistan', name: 'SAYED AHSAN', idNo: '1031', department: 'Factory Office' },
    { sl: 182, nationality: 'Saudi', name: 'HIJAB MAJID ALBARAQ', idNo: '2164', department: 'HO Office' },
    { sl: 183, nationality: 'Pakistan', name: 'TIMOUR ', idNo: '4134', department: 'Driver' },
    { sl: 184, nationality: 'Bangladesh', name: 'SALMAN AHMED', idNo: '9265', department: 'Factory Office' },
  ];

  // ============================================
  // CREATE EMPLOYEES
  // ============================================
  const now = new Date();
  const currentYear = now.getFullYear();
  const baseJoinDate = new Date('2020-01-01'); // Base join date for all

  const employees = await Promise.all(
    rawEmployees.map(async (emp, index) => {
      const nationality = nationalityMap[emp.nationality] || Nationality.EXPAT;
      const isSaudi = nationality === Nationality.SAUDI;
      const deptId = deptMap[emp.department] || deptMap['Cut & Bend'];
      const bank = bankMap[emp.nationality] || BankName.AL_RAJHI;
      const iban = generateIBAN(emp.idNo, emp.nationality);
      
      // Generate realistic salary based on department and nationality
      let baseSalary = 4000;
      let housing = 1000;
      let transport = 500;
      let other = 300;
      
      if (isSaudi) {
        baseSalary = 8000 + Math.floor(Math.random() * 12000); // 8000-20000
        housing = 2500 + Math.floor(Math.random() * 5000);
        transport = 1000;
        other = 1000;
      } else {
        // Expat salaries by department
        const deptMultiplier: Record<string, number> = {
          'HO Office': 1.5,
          'Quality': 1.2,
          'Maintenance': 1.1,
          'Factory Office': 1.1,
          'Cut & Bend': 1.0,
          'Drawline': 1.0,
          'Driver': 1.0,
        };
        const mult = deptMultiplier[emp.department] || 1.0;
        baseSalary = Math.floor(3000 * mult + Math.random() * 2000);
        housing = Math.floor(800 * mult);
        transport = Math.floor(300 * mult);
        other = Math.floor(200 * mult);
      }

      // Parse name for first/last
      const nameParts = emp.name.trim().split(' ');
      const firstNameEn = nameParts[0] || 'Unknown';
      const lastNameEn = nameParts.slice(1).join(' ') || 'Employee';
      
      // Arabic name placeholder (would need actual Arabic names)
      const firstNameAr = firstNameEn;
      const lastNameAr = lastNameEn;

      const employeeNumber = `EMP-${String(emp.idNo).padStart(4, '0')}`;
      const grossSalary = baseSalary + housing + transport + other;

      // Determine if expat needs Iqama
      const iqamaNumber = isSaudi ? null : `2${emp.idNo.padStart(9, '0')}`;
      const nationalId = isSaudi ? `1${emp.idNo.padStart(9, '0')}` : null;
      const iqamaExpiryDate = isSaudi ? null : new Date('2026-12-31');
      const passportNumber = isSaudi ? null : `P${emp.idNo.padStart(7, '0')}`;
      const passportExpiryDate = isSaudi ? null : new Date('2028-12-31');
      const sponsorName = isSaudi ? null : 'TALAI AL-FOLATH FOR MANUFACTURING CO.';
      const gosiNumber = `123456789${String(emp.idNo).padStart(3, '0')}`;
      const qiwaContractId = `QIWA-${employeeNumber}`;
      const visaNumber = isSaudi ? null : `VISA-2024-${emp.idNo.padStart(6, '0')}`;

      // Generate join date (staggered over past 4 years)
      const joinDate = new Date(baseJoinDate.getTime() + (index * 24 * 60 * 60 * 1000 * 7));
      if (joinDate > now) joinDate.setFullYear(now.getFullYear() - 1);

      return prisma.employee.upsert({
        where: { employeeNumber },
        update: {},
        create: {
          employeeNumber,
          firstNameEn,
          lastNameEn,
          firstNameAr,
          lastNameAr,
          gender: Gender.MALE, // Default - would need actual data
          maritalStatus: MaritalStatus.SINGLE,
          religion: 'Muslim',
          dateOfBirth: new Date(1980 + Math.floor(Math.random() * 20), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
          nationality,
          mobileNumber: `+9665${Math.floor(Math.random() * 90000000) + 10000000}`,
          personalEmail: `${firstNameEn.toLowerCase()}.${lastNameEn.toLowerCase().replace(/\s+/g, '')}@talai.com.sa`,
          emergencyContactName: 'Emergency Contact',
          emergencyContactPhone: '+966500000000',
          emergencyContactRelation: 'Relative',
          nationalId,
          iqamaNumber,
          iqamaIssueDate: isSaudi ? null : new Date('2022-01-01'),
          iqamaExpiryDate,
          iqamaStatus: isSaudi ? null : IqamaStatus.VALID,
          borderNumber: isSaudi ? null : `1${emp.idNo.padStart(9, '0')}`,
          passportNumber,
          passportExpiryDate,
          passportIssueCountry: emp.nationality,
          sponsorName,
          gosiNumber,
          gosiApplicable: true,
          qiwaContractId,
          qiwaContractStatus: 'ACTIVE',
          muqeemStatus: isSaudi ? 'ACTIVE' : 'VALID',
          visaNumber,
          visaExpiryDate: isSaudi ? null : new Date('2026-12-31'),
          contractType: ContractType.FIXED_TERM,
          joinDate,
          probationEndDate: new Date(joinDate.getTime() + 90 * 24 * 60 * 60 * 1000),
          contractEndDate: new Date(joinDate.getTime() + 2 * 365 * 24 * 60 * 60 * 1000),
          status: EmploymentStatus.ACTIVE,
          positionEn: emp.department === 'Driver' ? 'Driver' : 
                     emp.department === 'HO Office' ? 'Office Staff' :
                     emp.department === 'Quality' ? 'Quality Inspector' :
                     emp.department === 'Maintenance' ? 'Maintenance Technician' :
                     emp.department === 'Factory Office' ? 'Factory Staff' :
                     'Production Worker',
          positionAr: emp.department === 'Driver' ? 'سائق' :
                     emp.department === 'HO Office' ? 'موظف مكتب' :
                     emp.department === 'Quality' ? 'مفتش جودة' :
                     emp.department === 'Maintenance' ? 'فني صيانة' :
                     emp.department === 'Factory Office' ? 'موظف مصنع' :
                     'عامل إنتاج',
          gradeLevel: 1,
          basicSalary: new Decimal(baseSalary),
          housingAllowance: new Decimal(housing),
          transportAllowance: new Decimal(transport),
          otherAllowances: new Decimal(other),
          grossSalary: new Decimal(grossSalary),
          bankName: bank,
          iban,
          accountHolderName: `${firstNameEn} ${lastNameEn}`,
          branchId: mainBranch.id,
          departmentId: deptId,
        },
      });
    })
  );

  console.log('✅ Employees created:', employees.length);

  // ============================================
  // ASSIGN SHIFTS (Factory workers get factory shifts, office gets morning)
  // ============================================
  const factoryDepts = ['Cut & Bend', 'Drawline', 'Maintenance', 'Quality'];
  const officeDepts = ['HO Office', 'Factory Office', 'Driver'];

  for (const emp of employees) {
    const empDept = rawEmployees.find(e => `EMP-${String(e.idNo).padStart(4, '0')}` === emp.employeeNumber)?.department;
    const isFactory = empDept && factoryDepts.includes(empDept);
    const isDriver = empDept === 'Driver';
    
    let shiftId = shifts[0].id; // Morning shift default
    if (isDriver) shiftId = shifts[2].id; // Factory A for drivers
    else if (isFactory) shiftId = shifts[2].id; // Factory A for production
    
    await prisma.employeeShift.upsert({
      where: { id: `es-${emp.id}` },
      update: {},
      create: {
        id: `es-${emp.id}`,
        employeeId: emp.id,
        shiftId,
        effectiveFrom: emp.joinDate,
        isActive: true,
      },
    });
  }

  console.log('✅ Employee shifts assigned');

  // ============================================
  // LEAVE BALANCES
  // ============================================
  for (const emp of employees) {
    for (const policy of leavePolicies) {
      let entitledDays = 0;
      if (policy.leaveType === LeaveType.ANNUAL) {
        entitledDays = 21; // Default, would calculate based on join date
      } else if (policy.leaveType === LeaveType.SICK) {
        entitledDays = 120;
      } else if (policy.leaveType === LeaveType.HAJJ) {
        entitledDays = 15;
      } else if (policy.leaveType === LeaveType.MARRIAGE) {
        entitledDays = 5;
      } else if (policy.leaveType === LeaveType.PATERNITY) {
        entitledDays = 3;
      } else if (policy.leaveType === LeaveType.BEREAVEMENT) {
        entitledDays = 5;
      } else if (policy.leaveType === LeaveType.MATERNITY && emp.gender === Gender.FEMALE) {
        entitledDays = 70;
      }

      if (entitledDays > 0) {
        await prisma.leaveBalance.upsert({
          where: { id: `lb-${emp.employeeNumber}-${policy.leaveType}-${currentYear}` },
          update: {},
          create: {
            id: `lb-${emp.employeeNumber}-${policy.leaveType}-${currentYear}`,
            employeeId: emp.id,
            leavePolicyId: policy.id,
            year: currentYear,
            totalEntitled: new Decimal(entitledDays),
            used: new Decimal(0),
            carriedForward: new Decimal(0),
          },
        });
      }
    }
  }

  console.log('✅ Leave balances created');

  // ============================================
  // NOTIFICATIONS (for expiring documents)
  // ============================================
  // Add some notifications for demonstration
  const expatEmployees = employees.filter(e => e.nationality === Nationality.EXPAT).slice(0, 5);
  for (let i = 0; i < expatEmployees.length; i++) {
    const emp = expatEmployees[i];
    await prisma.notification.upsert({
      where: { id: `notif-iqama-${i}` },
      update: {},
      create: {
        id: `notif-iqama-${i}`,
        companyId: company.id,
        type: 'IQAMA_EXPIRY',
        titleEn: 'Iqama Expiring Soon',
        titleAr: 'إقامة منتهية الصلاحية قريباً',
        messageEn: `${emp.firstNameEn} ${emp.lastNameEn} (${emp.employeeNumber}) has Iqama expiring soon`,
        messageAr: `${emp.firstNameAr} ${emp.lastNameAr} (${emp.employeeNumber}) إقامته تنتهي قريباً`,
        entityType: 'EMPLOYEE',
        entityId: emp.id,
        severity: i < 2 ? 'CRITICAL' : 'WARNING',
      },
    });
  }

  console.log('✅ Notifications created');

  // ============================================
  // GOVERNMENT SYNC LOGS
  // ============================================
  await Promise.all([
    prisma.governmentSyncLog.upsert({
      where: { id: 'gsl-qiwa' },
      update: {},
      create: {
        id: 'gsl-qiwa',
        companyId: company.id,
        platform: 'QIWA',
        operation: 'SYNC_CONTRACTS',
        status: 'SUCCESS',
        recordsProcessed: employees.length,
        recordsFailed: 0,
        initiatedBy: 'System',
        createdAt: new Date('2024-11-01'),
      },
    }),
    prisma.governmentSyncLog.upsert({
      where: { id: 'gsl-gosi' },
      update: {},
      create: {
        id: 'gsl-gosi',
        companyId: company.id,
        platform: 'GOSI',
        operation: 'SYNC_WAGES',
        status: 'SUCCESS',
        recordsProcessed: employees.length,
        recordsFailed: 0,
        initiatedBy: 'System',
        createdAt: new Date('2024-11-15'),
      },
    }),
    prisma.governmentSyncLog.upsert({
      where: { id: 'gsl-mudad' },
      update: {},
      create: {
        id: 'gsl-mudad',
        companyId: company.id,
        platform: 'MUDAD',
        operation: 'WPS_SUBMIT',
        status: 'SUCCESS',
        recordsProcessed: employees.length,
        recordsFailed: 0,
        initiatedBy: 'HR Admin',
        createdAt: new Date('2024-11-25'),
      },
    }),
    prisma.governmentSyncLog.upsert({
      where: { id: 'gsl-muqeem' },
      update: {},
      create: {
        id: 'gsl-muqeem',
        companyId: company.id,
        platform: 'MUQEEM',
        operation: 'IQAMA_CHECK',
        status: 'PARTIAL',
        recordsProcessed: employees.filter(e => e.nationality === Nationality.EXPAT).length,
        recordsFailed: 3,
        errorMessage: '3 employees with expiring Iqamas',
        initiatedBy: 'System',
        createdAt: new Date('2024-11-28'),
      },
    }),
  ]);

  console.log('✅ Government sync logs created');

  console.log('🎉 Database seeding completed successfully for TALAI AL-FOLATH!');
  console.log(`📊 Total employees: ${employees.length}`);
  console.log(`🇸🇦 Saudi employees: ${employees.filter(e => e.nationality === Nationality.SAUDI).length}`);
  console.log(`🌍 Expat employees: ${employees.filter(e => e.nationality === Nationality.EXPAT).length}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });