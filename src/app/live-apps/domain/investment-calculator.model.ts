export interface InvestmentInput {
  readonly initialInvestment: number;
  readonly annualInvestment: number;
  readonly expectedReturn: number;
  readonly duration: number;
}

export interface AnnualInvestmentResult {
  readonly year: number;
  readonly interest: number;
  readonly valueEndOfYear: number;
  readonly annualInvestment: number;
  readonly totalInterest: number;
  readonly totalAmountInvested: number;
}

export const DEFAULT_INVESTMENT_INPUT: InvestmentInput = {
  initialInvestment: 10000,
  annualInvestment: 1200,
  expectedReturn: 6,
  duration: 10,
};

export function calculateInvestmentResults(
  data: InvestmentInput,
): AnnualInvestmentResult[] {
  const { initialInvestment, annualInvestment, expectedReturn, duration } = data;
  if (
    !Number.isFinite(initialInvestment) ||
    !Number.isFinite(annualInvestment) ||
    !Number.isFinite(expectedReturn) ||
    !Number.isFinite(duration) ||
    duration < 1 ||
    duration > 60 ||
    initialInvestment < 0 ||
    annualInvestment < 0
  ) {
    return [];
  }

  const years = Math.floor(duration);
  const annualData: AnnualInvestmentResult[] = [];
  let investmentValue = initialInvestment;

  for (let i = 0; i < years; i++) {
    const year = i + 1;
    const interestEarnedInYear = investmentValue * (expectedReturn / 100);
    investmentValue += interestEarnedInYear + annualInvestment;
    const totalInterest =
      investmentValue - annualInvestment * year - initialInvestment;
    annualData.push({
      year,
      interest: interestEarnedInYear,
      valueEndOfYear: investmentValue,
      annualInvestment,
      totalInterest,
      totalAmountInvested: initialInvestment + annualInvestment * year,
    });
  }

  return annualData;
}
