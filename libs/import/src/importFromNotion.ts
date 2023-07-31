export const importFromNotion = (
  source: string
): Record<string, Array<unknown>> => {
  const data: Record<string, Array<unknown>> = {};
  const json = JSON.parse(source);

  // Iterate through first row of json to get column names
  for (const column of json[0]) {
    data[column.column_name] = [];
  }

  for (const row of json) {
    for (const column of row) {
      data[column.column_name].push(column.value);
    }
  }
  return data;
};
