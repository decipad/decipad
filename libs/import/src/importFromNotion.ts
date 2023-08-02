export const importFromNotion = (
  source: object
): Record<string, Array<object>> => {
  // Turns a parsed notion response into a json object
  const data: Record<string, Array<object>> = {};
  // Iterate through first row of json to get column names
  for (const column of source[0]) {
    data[column.column_name] = [];
  }

  for (const row of source) {
    for (const column of row) {
      data[column.column_name].push(column.value);
    }
  }
  return data;
};
