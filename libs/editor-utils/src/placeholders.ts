const CLPlaceholders = [
  'Distance = 60 km/h * Time',
  'Profit = Revenue - Cost',
  '10 minutes per kilometer in miles per hour',
  'SalaryForThreeMonths = Salary * 3 months',
  'Expenses = sum(Budget.Costs)',
];

export const placeholderForCalculationLine = () => {
  return CLPlaceholders[Math.floor(Math.random() * CLPlaceholders.length)];
};
