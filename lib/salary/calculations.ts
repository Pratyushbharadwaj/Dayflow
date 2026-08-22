export interface SalaryBreakupCalculation {
  wage: number;
  basic: number;
  hra: number;
  standardAllowance: number;
  performanceBonus: number;
  lta: number;
  fixedAllowance: number;
  professionalTax: number;
  employeePf: number;
  employerPf: number;
  totalEarnings: number;
  totalDeductions: number;
  netTakeHome: number;
  annualCtc: number;
}

/**
 * Calculates standard salary components from monthly wage per PRD Section 11.4 reference rules.
 */
export function calculateDefaultSalaryBreakup(wage: number): SalaryBreakupCalculation {
  const basic = Math.round(wage * 0.5 * 100) / 100; // 50% of Wage
  const hra = Math.round(basic * 0.5 * 100) / 100; // 50% of Basic
  const standardAllowance = 4167; // Reference Standard Allowance
  const performanceBonus = Math.round(basic * 0.0833 * 100) / 100; // 8.33% of Basic
  const lta = Math.round(basic * 0.0833 * 100) / 100; // 8.33% of Basic

  const otherComponentsSum = basic + hra + standardAllowance + performanceBonus + lta;
  const fixedAllowance = Math.max(0, Math.round((wage - otherComponentsSum) * 100) / 100);

  const professionalTax = 200; // Reference PT rate
  const employeePf = Math.round(basic * 0.12 * 100) / 100; // 12% of Basic
  const employerPf = Math.round(basic * 0.12 * 100) / 100; // 12% of Basic

  const totalEarnings = basic + hra + standardAllowance + performanceBonus + lta + fixedAllowance;
  const totalDeductions = professionalTax + employeePf;
  const netTakeHome = Math.round((totalEarnings - totalDeductions) * 100) / 100;
  const annualCtc = Math.round(wage * 12 * 100) / 100;

  return {
    wage,
    basic,
    hra,
    standardAllowance,
    performanceBonus,
    lta,
    fixedAllowance,
    professionalTax,
    employeePf,
    employerPf,
    totalEarnings,
    totalDeductions,
    netTakeHome,
    annualCtc,
  };
}
