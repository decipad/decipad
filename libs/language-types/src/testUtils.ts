export function U(units: string | Unit | Unit[], opts?: Partial<Unit>): Unit[] {
  const unitsArr = Array.isArray(units) ? units : [units];
  return unitsArr.map((unit) => u(unit, opts));
}
