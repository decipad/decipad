const StructuredPlaceholdersFormulas = ['14 * 3'];
const StructuredPlaceholdersSimple = ['$100'];
const CLPlaceholders = [
  '60 km/h * Time',
  'Revenue - Cost',
  '10 minutes per kilometer in miles per hour',
  'Salary * 3 months',
  'sum(Budget.Costs)',
];

export const placeholderForCalculationLine = () => {
  return CLPlaceholders[Math.floor(Math.random() * CLPlaceholders.length)];
};

export const placeholderForStructuredCodelines = (isFormula?: boolean) => {
  const placeholders = isFormula
    ? StructuredPlaceholdersFormulas
    : StructuredPlaceholdersSimple;
  return placeholders[Math.floor(Math.random() * placeholders.length)];
};
