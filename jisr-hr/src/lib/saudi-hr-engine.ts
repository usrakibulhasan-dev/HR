'use server';

import { Decimal } from '@prisma/client/runtime/library';
import { Nationality, ContractType, TerminationReason, Gender } from '@prisma/client';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface SalaryComponents {
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowances: number;
}

export interface GOSIResult {
  employeeShare: number;
  employerShare: number;
  totalGOSI: number;
  gosiableWage: number;
  employeeRate: number;
  employerRate: number;
  breakdown: {
    annuitiesEmployee: number;
    sanedEmployee: number;
    annuitiesEmployer: number;
    sanedEmployer: number;
    occupationalHazardsEmployer: number;
  };
}

export interface OvertimeResult {
  hourlyWage: number;
  basicHourlyWage: number;
  overtimeRate: number;
  overtimeHours: number;
  overtimePay: number;
  isRamadan: boolean;
}

export interface EOSBResult {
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
  calculationDetails: Record<string, any>;
}

export interface NitaqatResult {
  saudiCount: number;
  expatCount: number;
  totalCount: number;
  weightedSaudiCount: number;
  saudizationPercentage: number;
  band: 'PLATINUM' | 'HIGH_GREEN' | 'MID_GREEN' | 'LOW_GREEN' | 'YELLOW' | 'RED';
  requiredSaudiCount: number;
  shortfall: number;
}

export interface WPSRecord {
  employeeNumber: string;
  nationalIdOrIqama: string;
  bankBIC: string;
  iban: string;
  paymentStartDate: string; // YYYYMMDD
  paymentEndDate: string;   // YYYYMMDD
  workingDays: number;
  netSalary: number;
  basicSalary: number;
  housingAllowance: number;
  otherEarnings: number;
  deductions: number;
}

export interface SIFHeader {
  companyId: string;
  companyName: string;
  bankBIC: string;
  paymentDate: string; // YYYYMMDD
  totalRecords: number;
  totalAmount: number;
  currency: 'SAR';
  sequenceNumber: number;
}

// ============================================
// CONSTANTS
// ============================================

const GOSI_CAP = 45000; // Monthly cap in SAR

// GOSI Rates (Standard)
const GOSI_RATES = {
  // Saudi Nationals
  SAUDI: {
    employee: {
      annuities: 0.09,    // 9%
      saned: 0.0075,      // 0.75%
      total: 0.0975,      // 9.75%
    },
    employer: {
      annuities: 0.09,    // 9%
      saned: 0.0075,      // 0.75%
      occupationalHazards: 0.02, // 2%
      total: 0.1175,      // 11.75%
    },
  },
  // Non-Saudi Expats
  EXPAT: {
    employee: {
      annuities: 0,
      saned: 0,
      total: 0,
    },
    employer: {
      annuities: 0,
      saned: 0,
      occupationalHazards: 0.02, // 2%
      total: 0.02,
    },
  },
  // New Entrants (Post-July 2024) - Configurable
  NEW_ENTRANT: {
    employee: {
      annuities: 0.09,
      saned: 0.0075,
      total: 0.0975,
    },
    employer: {
      annuities: 0.09,
      saned: 0.0075,
      occupationalHazards: 0.02,
      total: 0.1175,
    },
  },
};

// Bank BIC Codes for Saudi Banks
const BANK_BIC_CODES: Record<string, string> = {
  AL_RAJHI: 'ALRIHU2R',
  SNB: 'NCBKSAJE',
  RIYAD_BANK: 'RIBLSARI',
  SABB: 'SABBSARI',
  ALINMA: 'ALINSARI',
  BANK_AL_BILAD: 'BILBSARI',
  BANK_AL_JAZIRA: 'BOFSSARI',
  ARAB_NATIONAL_BANK: 'ARNBSARI',
  SAUDI_INVESTMENT_BANK: 'SIBLSARI',
  OTHER: 'OTHR',
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

function toNumber(value: Decimal | number | string): number {
  if (value instanceof Decimal) return value.toNumber();
  return Number(value);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function daysBetween(start: Date, end: Date): number {
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function yearsOfServiceDays(start: Date, end: Date): number {
  return daysBetween(start, end);
}

// ============================================
// GOSI CALCULATION ENGINE
// ============================================

export interface GOSIInput {
  nationality: Nationality;
  basicSalary: number;
  housingAllowance: number;
  isNewEntrant?: boolean; // Post-July 2024 new hires
  joinDate?: Date; // For new entrant determination
}

/**
 * Calculate GOSI contributions per Saudi Labor Law
 * Saudi Nationals: Employee 9.75% (9% Annuities + 0.75% SANED), Employer 11.75% (9% Annuities + 0.75% SANED + 2% Occupational Hazards)
 * Non-Saudi Expats: Employee 0%, Employer 2% (Occupational Hazards only)
 * Applied to (Basic Salary + Housing Allowance), capped at SAR 45,000/month
 */
export function calculateGOSI(input: GOSIInput): GOSIResult {
  const { nationality, basicSalary, housingAllowance, isNewEntrant = false, joinDate } = input;

  // Determine if new entrant (post-July 2024)
  const isNewHire = isNewEntrant || (joinDate && joinDate >= new Date('2024-07-01'));

  // GOSIable wage = Basic + Housing, capped at 45,000
  const gosiableWage = Math.min(basicSalary + housingAllowance, GOSI_CAP);

  let rates = nationality === Nationality.SAUDI
    ? (isNewHire ? GOSI_RATES.NEW_ENTRANT : GOSI_RATES.SAUDI)
    : GOSI_RATES.EXPAT;

  const employeeShare = round2(gosiableWage * rates.employee.total);
  const employerShare = round2(gosiableWage * rates.employer.total);
  const totalGOSI = round2(employeeShare + employerShare);

  return {
    employeeShare,
    employerShare,
    totalGOSI,
    gosiableWage,
    employeeRate: rates.employee.total,
    employerRate: rates.employer.total,
    breakdown: {
      annuitiesEmployee: round2(gosiableWage * rates.employee.annuities),
      sanedEmployee: round2(gosiableWage * rates.employee.saned),
      annuitiesEmployer: round2(gosiableWage * rates.employer.annuities),
      sanedEmployer: round2(gosiableWage * rates.employer.saned),
      occupationalHazardsEmployer: round2(gosiableWage * rates.employer.occupationalHazards),
    },
  };
}

// ============================================
// OVERTIME CALCULATION (Article 107)
// ============================================

export interface OvertimeInput {
  basicSalary: number;
  totalMonthlySalary: number; // Basic + Housing + Transport + Fixed Allowances
  overtimeHours: number;
  isRamadan?: boolean;
  isMuslim?: boolean;
  workingHoursPerDay?: number; // Standard 8, Ramadan 6 for Muslims
}

/**
 * Calculate overtime per Saudi Labor Law Article 107
 * Hourly Wage = Total Monthly Salary / 30 / 8
 * Basic Hourly Wage = Basic Salary / 30 / 8
 * Overtime Rate = Basic Hourly Wage * 1.5 (or standard hourly rate + 50% of basic hourly rate)
 * Ramadan: Working hours reduced to 6/day for Muslim employees
 */
export function calculateOvertime(input: OvertimeInput): OvertimeResult {
  const {
    basicSalary,
    totalMonthlySalary,
    overtimeHours,
    isRamadan = false,
    isMuslim = true,
    workingHoursPerDay = 8,
  } = input;

  // Determine effective working hours per day
  let effectiveHoursPerDay = workingHoursPerDay;
  if (isRamadan && isMuslim) {
    effectiveHoursPerDay = 6; // Ramadan reduced hours for Muslims
  }

  const hourlyWage = round3(totalMonthlySalary / 30 / effectiveHoursPerDay);
  const basicHourlyWage = round3(basicSalary / 30 / effectiveHoursPerDay);

  // Overtime rate = Basic hourly wage * 1.5 (50% premium on basic)
  const overtimeRate = round3(basicHourlyWage * 1.5);

  const overtimePay = round2(overtimeRate * overtimeHours);

  return {
    hourlyWage,
    basicHourlyWage,
    overtimeRate,
    overtimeHours,
    overtimePay,
    isRamadan: isRamadan && isMuslim,
  };
}

// ============================================
// END-OF-SERVICE BENEFITS (EOSB) - Articles 84 & 85
// ============================================

export interface EOSBInput {
  // Salary components
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  fixedAllowances: number; // Other fixed allowances

  // Employment dates
  joinDate: Date;
  terminationDate: Date; // Last working day
  lastWorkingDate: Date;

  // Termination reason
  terminationReason: TerminationReason;

  // Leave balance
  unusedLeaveDays: number;

  // Notice period (if applicable)
  noticePeriodDays?: number;
  noticePeriodPaid?: boolean;

  // Other dues
  otherDues?: number;
}

/**
 * Calculate End-of-Service Benefits per Saudi Labor Law Articles 84 & 85
 * Base Wage = Basic + Housing + Transport + Fixed Allowances
 * Article 84 (Employer termination/contract expiry): 0.5 month/year for first 5 years, 1 month/year thereafter
 * Article 85 (Resignation): Reduction based on years of service
 */
export function calculateEOSB(input: EOSBInput): EOSBResult {
  const {
    basicSalary,
    housingAllowance,
    transportAllowance,
    fixedAllowances,
    joinDate,
    terminationDate,
    lastWorkingDate,
    terminationReason,
    unusedLeaveDays,
    noticePeriodDays = 0,
    noticePeriodPaid = false,
    otherDues = 0,
  } = input;

  // Base Wage = Basic + Housing + Transport + Fixed Allowances
  const baseWage = basicSalary + housingAllowance + transportAllowance + fixedAllowances;

  // Total service in days
  const totalServiceDays = daysBetween(joinDate, terminationDate);
  const totalServiceYears = round2(totalServiceDays / 365);

  // Split service into first 5 years and after 5 years
  const fiveYearsInDays = 5 * 365;
  const firstFiveYearsDays = Math.min(totalServiceDays, fiveYearsInDays);
  const afterFiveYearsDays = Math.max(0, totalServiceDays - fiveYearsInDays);

  // Daily wage
  const dailyWage = baseWage / 30;

  // Article 84 calculation
  // First 5 years: 0.5 month wage per year (prorated to days)
  const firstFiveYearsAward = round2((firstFiveYearsDays / 365) * 0.5 * baseWage);
  // After 5 years: 1 month wage per year (prorated to days)
  const afterFiveYearsAward = round2((afterFiveYearsDays / 365) * 1.0 * baseWage);
  const totalGratuity = round2(firstFiveYearsAward + afterFiveYearsAward);

  // Article 85 - Resignation reduction
  let resignationReductionPercent = 0;
  let resignationReductionAmount = 0;

  if (terminationReason === TerminationReason.RESIGNATION) {
    if (totalServiceYears < 2) {
      resignationReductionPercent = 100; // 0% of award
    } else if (totalServiceYears < 5) {
      resignationReductionPercent = 66.67; // 1/3 of award (33.33% reduction)
    } else if (totalServiceYears < 10) {
      resignationReductionPercent = 33.33; // 2/3 of award (66.67% reduction)
    } else {
      resignationReductionPercent = 0; // 100% of award
    }
    resignationReductionAmount = round2(totalGratuity * (resignationReductionPercent / 100));
  }

  // Gratuity after resignation reduction
  const gratuityAfterReduction = round2(totalGratuity - resignationReductionAmount);

  // Unused leave encashment (based on base wage)
  const unusedLeaveEncashment = round2(unusedLeaveDays * dailyWage);

  // Notice period pay (if not worked but paid)
  const noticePeriodPay = noticePeriodPaid && noticePeriodDays > 0
    ? round2(noticePeriodDays * dailyWage)
    : 0;

  // Total settlement
  const totalSettlement = round2(
    gratuityAfterReduction +
    unusedLeaveEncashment +
    noticePeriodPay +
    otherDues
  );

  return {
    baseWage,
    totalServiceDays,
    totalServiceYears,
    firstFiveYearsDays,
    afterFiveYearsDays,
    firstFiveYearsAward,
    afterFiveYearsAward,
    totalGratuity,
    resignationReductionPercent,
    resignationReductionAmount,
    unusedLeaveDays,
    unusedLeaveEncashment,
    noticePeriodPay,
    otherDues,
    totalSettlement,
    calculationDetails: {
      baseWageComponents: {
        basicSalary,
        housingAllowance,
        transportAllowance,
        fixedAllowances,
      },
      dailyWage,
      serviceBreakdown: {
        totalDays: totalServiceDays,
        totalYears: totalServiceYears,
        firstFiveYearsDays,
        afterFiveYearsDays,
      },
      article84: {
        firstFiveYearsRate: 0.5,
        afterFiveYearsRate: 1.0,
        firstFiveYearsAward,
        afterFiveYearsAward,
        total: totalGratuity,
      },
      article85: {
        applicable: terminationReason === TerminationReason.RESIGNATION,
        reductionPercent: resignationReductionPercent,
        reductionAmount: resignationReductionAmount,
        finalGratuity: gratuityAfterReduction,
      },
      additionalEntitlements: {
        unusedLeaveDays,
        unusedLeaveEncashment,
        noticePeriodDays,
        noticePeriodPay,
        otherDues,
      },
    },
  };
}

// ============================================
// NITAQAT (SAUDIZATION) CALCULATOR
// ============================================

export interface NitaqatInput {
  employees: Array<{
    nationality: Nationality;
    isFemale?: boolean;
    isDisabled?: boolean;
    joinDate: Date;
  }>;
  companySize?: 'SMALL' | 'MEDIUM' | 'LARGE'; // For future band calculation
}

/**
 * Calculate Nitaqat (Saudization) percentage and band
 * Weighted Saudi count: Saudi males = 1, Saudi females = 2, Saudi disabled = 4
 * Band thresholds vary by company size and activity
 */
export function calculateNitaqat(input: NitaqatInput): NitaqatResult {
  const { employees } = input;

  let saudiCount = 0;
  let expatCount = 0;
  let weightedSaudiCount = 0;

  for (const emp of employees) {
    if (emp.nationality === Nationality.SAUDI) {
      saudiCount++;
      // Weighting: Male = 1, Female = 2, Disabled = 4
      if (emp.isDisabled) {
        weightedSaudiCount += 4;
      } else if (emp.isFemale) {
        weightedSaudiCount += 2;
      } else {
        weightedSaudiCount += 1;
      }
    } else {
      expatCount++;
    }
  }

  const totalCount = saudiCount + expatCount;
  const saudizationPercentage = totalCount > 0
    ? round2((weightedSaudiCount / totalCount) * 100)
    : 0;

  // Simplified band calculation (actual thresholds vary by activity/entity size)
  let band: NitaqatResult['band'] = 'RED';
  if (saudizationPercentage >= 80) band = 'PLATINUM';
  else if (saudizationPercentage >= 60) band = 'HIGH_GREEN';
  else if (saudizationPercentage >= 40) band = 'MID_GREEN';
  else if (saudizationPercentage >= 20) band = 'LOW_GREEN';
  else if (saudizationPercentage >= 10) band = 'YELLOW';
  else band = 'RED';

  // Estimate required Saudi count for next band
  const bandThresholds = {
    PLATINUM: 80,
    HIGH_GREEN: 60,
    MID_GREEN: 40,
    LOW_GREEN: 20,
    YELLOW: 10,
    RED: 0,
  };

  const currentBandThreshold = bandThresholds[band];
  const nextBandThreshold = Object.entries(bandThresholds)
    .filter(([_, v]) => v > currentBandThreshold)
    .sort((a, b) => a[1] - b[1])[0];

  let requiredSaudiCount = 0;
  let shortfall = 0;

  if (nextBandThreshold) {
    const [, threshold] = nextBandThreshold;
    requiredSaudiCount = Math.ceil((threshold / 100) * totalCount);
    shortfall = Math.max(0, requiredSaudiCount - saudiCount);
  }

  return {
    saudiCount,
    expatCount,
    totalCount,
    weightedSaudiCount,
    saudizationPercentage,
    band,
    requiredSaudiCount,
    shortfall,
  };
}

// ============================================
// MUDAD WPS (WAGE PROTECTION SYSTEM) SIF GENERATOR
// ============================================

export interface WPSInput {
  companyId: string;
  companyName: string;
  bankBIC: string; // Company's bank BIC
  paymentDate: Date;
  sequenceNumber: number;
  employees: Array<{
    employeeNumber: string;
    nationalIdOrIqama: string;
    bankName: keyof typeof BANK_BIC_CODES;
    iban: string;
    paymentStartDate: Date;
    paymentEndDate: Date;
    workingDays: number;
    netSalary: number;
    basicSalary: number;
    housingAllowance: number;
    otherEarnings: number;
    deductions: number;
  }>;
}

/**
 * Generate Mudad WPS SIF file content
 * SIF Format: Fixed-width or CSV format for bank submission
 */
export function generateWPS_SIF(input: WPSInput): { header: SIFHeader; records: WPSRecord[]; content: string } {
  const { companyId, companyName, bankBIC, paymentDate, sequenceNumber, employees } = input;

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0].replace(/-/g, '');
  };

  const records: WPSRecord[] = employees.map((emp) => ({
    employeeNumber: emp.employeeNumber.padStart(10, '0'),
    nationalIdOrIqama: emp.nationalIdOrIqama.padStart(15, '0'),
    bankBIC: BANK_BIC_CODES[emp.bankName] || BANK_BIC_CODES.OTHER,
    iban: emp.iban.replace(/\s/g, '').toUpperCase(),
    paymentStartDate: formatDate(emp.paymentStartDate),
    paymentEndDate: formatDate(emp.paymentEndDate),
    workingDays: emp.workingDays,
    netSalary: round2(emp.netSalary),
    basicSalary: round2(emp.basicSalary),
    housingAllowance: round2(emp.housingAllowance),
    otherEarnings: round2(emp.otherEarnings),
    deductions: round2(emp.deductions),
  }));

  const totalAmount = round2(records.reduce((sum, r) => sum + r.netSalary, 0));

  const header: SIFHeader = {
    companyId,
    companyName,
    bankBIC,
    paymentDate: formatDate(paymentDate),
    totalRecords: records.length,
    totalAmount,
    currency: 'SAR',
    sequenceNumber,
  };

  // Generate SIF content (CSV format for compatibility)
  const headerLine = `H,${header.companyId},${header.companyName},${header.bankBIC},${header.paymentDate},${header.totalRecords},${header.totalAmount.toFixed(2)},${header.currency},${header.sequenceNumber}`;

  const recordLines = records.map((r, i) =>
    `D,${r.employeeNumber},${r.nationalIdOrIqama},${r.bankBIC},${r.iban},${r.paymentStartDate},${r.paymentEndDate},${r.workingDays},${r.netSalary.toFixed(2)},${r.basicSalary.toFixed(2)},${r.housingAllowance.toFixed(2)},${r.otherEarnings.toFixed(2)},${r.deductions.toFixed(2)}`
  );

  const footerLine = `F,${records.length},${totalAmount.toFixed(2)}`;

  const content = [headerLine, ...recordLines, footerLine].join('\n');

  return { header, records, content };
}

/**
 * Generate CSV format for WPS (alternative to SIF)
 */
export function generateWPS_CSV(input: WPSInput): string {
  const { employees } = input;

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const headers = [
    'Employee Number',
    'National ID / Iqama',
    'Bank BIC',
    'IBAN',
    'Payment Start Date',
    'Payment End Date',
    'Working Days',
    'Net Salary (SAR)',
    'Basic Salary (SAR)',
    'Housing Allowance (SAR)',
    'Other Earnings (SAR)',
    'Deductions (SAR)',
  ];

  const rows = employees.map((emp) => [
    emp.employeeNumber,
    emp.nationalIdOrIqama,
    BANK_BIC_CODES[emp.bankName] || BANK_BIC_CODES.OTHER,
    emp.iban.replace(/\s/g, '').toUpperCase(),
    formatDate(emp.paymentStartDate),
    formatDate(emp.paymentEndDate),
    emp.workingDays.toString(),
    round2(emp.netSalary).toFixed(2),
    round2(emp.basicSalary).toFixed(2),
    round2(emp.housingAllowance).toFixed(2),
    round2(emp.otherEarnings).toFixed(2),
    round2(emp.deductions).toFixed(2),
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

// ============================================
// PAYSLIP GENERATOR
// ============================================

export interface PayslipData {
  // Company info
  companyNameEn: string;
  companyNameAr: string;
  companyAddressEn: string;
  companyAddressAr: string;
  companyCR: string;
  companyGOSI: string;

  // Employee info
  employeeNumber: string;
  employeeNameEn: string;
  employeeNameAr: string;
  nationalIdOrIqama: string;
  positionEn: string;
  positionAr: string;
  departmentEn: string;
  departmentAr: string;
  joinDate: Date;
  bankName: string;
  iban: string;

  // Pay period
  payPeriodStart: Date;
  payPeriodEnd: Date;
  paymentDate: Date;
  workingDays: number;
  actualWorkingDays: number;

  // Earnings
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowances: number;
  overtimePay: number;
  bonus: number;
  commission: number;
  totalEarnings: number;

  // Deductions
  employeeGOSI: number;
  unpaidLeaveDeduction: number;
  lateDeduction: number;
  loanDeduction: number;
  advanceDeduction: number;
  otherDeductions: number;
  totalDeductions: number;

  // Employer costs
  employerGOSI: number;

  // Net
  netSalary: number;

  // Leave balances
  annualLeaveBalance: number;
  sickLeaveBalance: number;

  // Language
  locale: 'en' | 'ar';
}

/**
 * Generate bilingual HTML payslip
 */
export function generatePayslipHTML(data: PayslipData): string {
  const t = data.locale === 'ar' ? AR_LABELS : EN_LABELS;
  const isRTL = data.locale === 'ar';

  const formatCurrency = (val: number) => val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatDate = (date: Date) => date.toLocaleDateString(data.locale === 'ar' ? 'ar-SA' : 'en-GB');

  return `
<!DOCTYPE html>
<html lang="${data.locale}" dir="${isRTL ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <title>${t.payslip} - ${data.employeeNameEn}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: ${isRTL ? '"Noto Sans Arabic",' : ''} Arial, sans-serif; font-size: 12px; color: #1f2937; line-height: 1.5; }
    .container { max-width: 800px; margin: 0 auto; padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1e3a8a; padding-bottom: 15px; margin-bottom: 20px; }
    .company-info h1 { color: #1e3a8a; font-size: 24px; margin-bottom: 5px; }
    .company-info p { color: #6b7280; font-size: 13px; }
    .payslip-title { text-align: right; }
    .payslip-title h2 { color: #1e3a8a; font-size: 20px; }
    .payslip-title p { color: #6b7280; }
    .section { margin-bottom: 20px; }
    .section-title { background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px 15px; font-weight: bold; color: #1e3a8a; border-radius: 4px 4px 0 0; }
    .table { width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 0 0 4px 4px; overflow: hidden; }
    .table th, .table td { padding: 10px 15px; text-align: ${isRTL ? 'right' : 'left'}; border-bottom: 1px solid #e2e8f0; }
    .table th { background: #f8fafc; font-weight: 600; color: #374151; width: 50%; }
    .table td:last-child { text-align: ${isRTL ? 'left' : 'right'}; font-weight: 500; }
    .table tr:last-child td { border-bottom: none; }
    .totals-row { background: #fef3c7; font-weight: bold; }
    .net-salary-row { background: #dbeafe; font-weight: bold; color: #1e3a8a; font-size: 14px; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    @media print { body { padding: 0; } .container { padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="company-info">
        <h1>${data.companyNameEn}</h1>
        <p>${data.companyNameAr}</p>
        <p>${data.companyAddressEn} | ${data.companyAddressAr}</p>
        <p>CR: ${data.companyCR} | GOSI: ${data.companyGOSI}</p>
      </div>
      <div class="payslip-title">
        <h2>${t.payslip}</h2>
        <p>${t.period}: ${formatDate(data.payPeriodStart)} - ${formatDate(data.payPeriodEnd)}</p>
        <p>${t.paymentDate}: ${formatDate(data.paymentDate)}</p>
      </div>
    </div>

    <div class="two-col">
      <div class="section">
        <div class="section-title">${t.employeeInfo}</div>
        <table class="table">
          <tr><th>${t.employeeNumber}</th><td>${data.employeeNumber}</td></tr>
          <tr><th>${t.name}</th><td>${data.employeeNameEn} / ${data.employeeNameAr}</td></tr>
          <tr><th>${t.nationalIdIqama}</th><td>${data.nationalIdOrIqama}</td></tr>
          <tr><th>${t.position}</th><td>${data.positionEn} / ${data.positionAr}</td></tr>
          <tr><th>${t.department}</th><td>${data.departmentEn} / ${data.departmentAr}</td></tr>
          <tr><th>${t.joinDate}</th><td>${formatDate(data.joinDate)}</td></tr>
          <tr><th>${t.bank}</th><td>${data.bankName}</td></tr>
          <tr><th>${t.iban}</th><td>${data.iban}</td></tr>
        </table>
      </div>

      <div class="section">
        <div class="section-title">${t.attendanceSummary}</div>
        <table class="table">
          <tr><th>${t.workingDays}</th><td>${data.workingDays}</td></tr>
          <tr><th>${t.actualWorkingDays}</th><td>${data.actualWorkingDays}</td></tr>
          <tr><th>${t.annualLeaveBal}</th><td>${data.annualLeaveBalance} ${t.days}</td></tr>
          <tr><th>${t.sickLeaveBal}</th><td>${data.sickLeaveBalance} ${t.days}</td></tr>
        </table>
      </div>
    </div>

    <div class="section">
      <div class="section-title">${t.earnings}</div>
      <table class="table">
        <tr><th>${t.basicSalary}</th><td>${formatCurrency(data.basicSalary)} SAR</td></tr>
        <tr><th>${t.housingAllowance}</th><td>${formatCurrency(data.housingAllowance)} SAR</td></tr>
        <tr><th>${t.transportAllowance}</th><td>${formatCurrency(data.transportAllowance)} SAR</td></tr>
        <tr><th>${t.otherAllowances}</th><td>${formatCurrency(data.otherAllowances)} SAR</td></tr>
        ${data.overtimePay > 0 ? `<tr><th>${t.overtimePay}</th><td>${formatCurrency(data.overtimePay)} SAR</td></tr>` : ''}
        ${data.bonus > 0 ? `<tr><th>${t.bonus}</th><td>${formatCurrency(data.bonus)} SAR</td></tr>` : ''}
        ${data.commission > 0 ? `<tr><th>${t.commission}</th><td>${formatCurrency(data.commission)} SAR</td></tr>` : ''}
        <tr class="totals-row"><th>${t.totalEarnings}</th><td>${formatCurrency(data.totalEarnings)} SAR</td></tr>
      </table>
    </div>

    <div class="section">
      <div class="section-title">${t.deductions}</div>
      <table class="table">
        <tr><th>${t.employeeGOSI}</th><td>${formatCurrency(data.employeeGOSI)} SAR</td></tr>
        ${data.unpaidLeaveDeduction > 0 ? `<tr><th>${t.unpaidLeaveDeduction}</th><td>${formatCurrency(data.unpaidLeaveDeduction)} SAR</td></tr>` : ''}
        ${data.lateDeduction > 0 ? `<tr><th>${t.lateDeduction}</th><td>${formatCurrency(data.lateDeduction)} SAR</td></tr>` : ''}
        ${data.loanDeduction > 0 ? `<tr><th>${t.loanDeduction}</th><td>${formatCurrency(data.loanDeduction)} SAR</td></tr>` : ''}
        ${data.advanceDeduction > 0 ? `<tr><th>${t.advanceDeduction}</th><td>${formatCurrency(data.advanceDeduction)} SAR</td></tr>` : ''}
        ${data.otherDeductions > 0 ? `<tr><th>${t.otherDeductions}</th><td>${formatCurrency(data.otherDeductions)} SAR</td></tr>` : ''}
        <tr class="totals-row"><th>${t.totalDeductions}</th><td>${formatCurrency(data.totalDeductions)} SAR</td></tr>
      </table>
    </div>

    <div class="section">
      <div class="section-title">${t.employerContributions}</div>
      <table class="table">
        <tr><th>${t.employerGOSI}</th><td>${formatCurrency(data.employerGOSI)} SAR</td></tr>
      </table>
    </div>

    <div class="section" style="text-align: ${isRTL ? 'right' : 'left'}; padding: 20px; background: #dbeafe; border-radius: 8px; border: 2px solid #1e3a8a;">
      <h3 style="color: #1e3a8a; margin-bottom: 10px;">${t.netSalary}: <span style="font-size: 24px;">${formatCurrency(data.netSalary)} SAR</span></h3>
      <p style="color: #6b7280; font-size: 11px;">${t.amountInWords}: ${numberToWords(data.netSalary, data.locale)} ${t.saudiRiyals}</p>
    </div>

    <div style="margin-top: 40px; display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 20px;">
      <div style="text-align: center; width: 30%;">
        <p style="font-size: 11px; color: #6b7280;">${t.preparedBy}</p>
        <br><br>
        <p style="border-top: 1px solid #9ca3af; padding-top: 5px;">________________________</p>
      </div>
      <div style="text-align: center; width: 30%;">
        <p style="font-size: 11px; color: #6b7280;">${t.authorizedBy}</p>
        <br><br>
        <p style="border-top: 1px solid #9ca3af; padding-top: 5px;">________________________</p>
      </div>
      <div style="text-align: center; width: 30%;">
        <p style="font-size: 11px; color: #6b7280;">${t.employeeSignature}</p>
        <br><br>
        <p style="border-top: 1px solid #9ca3af; padding-top: 5px;">________________________</p>
      </div>
    </div>
  </div>
</body>
</html>
`;
}

// Simple number to words for SAR
function numberToWords(num: number, locale: 'en' | 'ar'): string {
  const whole = Math.floor(num);
  const fraction = Math.round((num - whole) * 100);

  if (locale === 'ar') {
    // Simplified Arabic - in production use a proper library
    return `${whole} ريال و ${fraction} هللة`;
  }
  // Simplified English
  return `${whole} Riyals and ${fraction} Halalas`;
}

// ============================================
// TRANSLATION LABELS
// ============================================

const EN_LABELS = {
  payslip: 'PAYSLIP',
  period: 'Pay Period',
  paymentDate: 'Payment Date',
  employeeInfo: 'EMPLOYEE INFORMATION',
  employeeNumber: 'Employee No.',
  name: 'Name',
  nationalIdIqama: 'National ID / Iqama',
  position: 'Position',
  department: 'Department',
  joinDate: 'Join Date',
  bank: 'Bank',
  iban: 'IBAN',
  attendanceSummary: 'ATTENDANCE SUMMARY',
  workingDays: 'Working Days',
  actualWorkingDays: 'Actual Days Worked',
  annualLeaveBal: 'Annual Leave Balance',
  sickLeaveBal: 'Sick Leave Balance',
  days: 'days',
  earnings: 'EARNINGS',
  basicSalary: 'Basic Salary',
  housingAllowance: 'Housing Allowance',
  transportAllowance: 'Transport Allowance',
  otherAllowances: 'Other Allowances',
  overtimePay: 'Overtime Pay',
  bonus: 'Bonus',
  commission: 'Commission',
  totalEarnings: 'Total Earnings',
  deductions: 'DEDUCTIONS',
  employeeGOSI: 'Employee GOSI',
  unpaidLeaveDeduction: 'Unpaid Leave Deduction',
  lateDeduction: 'Late Deduction',
  loanDeduction: 'Loan Deduction',
  advanceDeduction: 'Advance Deduction',
  otherDeductions: 'Other Deductions',
  totalDeductions: 'Total Deductions',
  employerContributions: 'EMPLOYER CONTRIBUTIONS',
  employerGOSI: 'Employer GOSI',
  netSalary: 'NET SALARY',
  amountInWords: 'Amount in Words',
  saudiRiyals: 'Saudi Riyals',
  preparedBy: 'Prepared By',
  authorizedBy: 'Authorized By',
  employeeSignature: 'Employee Signature',
};

const AR_LABELS = {
  payslip: 'قِسْط الرَّاتِب',
  period: 'فترة الراتب',
  paymentDate: 'تاريخ الدفع',
  employeeInfo: 'معلومات الموظف',
  employeeNumber: 'رقم الموظف',
  name: 'الاسم',
  nationalIdIqama: 'الهوية الوطنية / الإقامة',
  position: 'المنصب',
  department: 'القسم',
  joinDate: 'تاريخ الالتحاق',
  bank: 'البنك',
  iban: 'الآيبان',
  attendanceSummary: 'ملخص الحضور',
  workingDays: 'أيام العمل',
  actualWorkingDays: 'أيام العمل الفعلية',
  annualLeaveBal: 'رصيد الإجازة السنوية',
  sickLeaveBal: 'رصيد الإجازة المرضية',
  days: 'يوم',
  earnings: 'الاستحقاقات',
  basicSalary: 'الراتب الأساسي',
  housingAllowance: 'بدل السكن',
  transportAllowance: 'بدل النقل',
  otherAllowances: 'بدلات أخرى',
  overtimePay: 'بدل العمل الإضافي',
  bonus: 'مكافأة',
  commission: 'عمولة',
  totalEarnings: 'إجمالي الاستحقاقات',
  deductions: 'الاستقطاعات',
  employeeGOSI: 'حصة الموظف في التأمينات',
  unpaidLeaveDeduction: 'استقطاع إجازة بدون راتب',
  lateDeduction: 'استقطاع تأخير',
  loanDeduction: 'استقطاع قرض',
  advanceDeduction: 'استقطاع سلفة',
  otherDeductions: 'استقطاعات أخرى',
  totalDeductions: 'إجمالي الاستقطاعات',
  employerContributions: 'مساهمات صاحب العمل',
  employerGOSI: 'حصة صاحب العمل في التأمينات',
  netSalary: 'صافي الراتب',
  amountInWords: 'المبلغ كتابة',
  saudiRiyals: 'ريال سعودي',
  preparedBy: 'أعد بواسطة',
  authorizedBy: 'اعتمد بواسطة',
  employeeSignature: 'توقيع الموظف',
};

// ============================================
// EXPORT ALL
// ============================================

export {
  GOSI_RATES,
  GOSI_CAP,
  BANK_BIC_CODES,
  toNumber,
  round2,
  round3,
  daysBetween,
  yearsOfServiceDays,
};