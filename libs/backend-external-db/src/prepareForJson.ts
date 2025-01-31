const preparingCellForJSON =
  (type: string) =>
  (cell: unknown): unknown => {
    switch (type) {
      case 'NUMERIC':
        return Number(cell);
    }
    return (cell as { value: unknown }).value ?? cell;
  };

export const prepareForJSON = (
  data: Record<string, Array<unknown>>,
  fields: Record<string, string>
): Record<string, Array<unknown>> =>
  Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      (Array.isArray(value) ? value : [value]).map(
        preparingCellForJSON(fields[key]?.toLowerCase() ?? '')
      ),
    ])
  );
