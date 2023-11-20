import { parseIntegrationFn } from './jsParsing';

describe('getEnvVarsFromJs', () => {
  test('should return correct data', () => {
    const js = `const getAirtableData = async (baseId, tableId) => {
  const response = await fetch(\`https://api.airtable.com/v0/\${baseId}/\${tableId}\`, {
    method: 'GET',
    headers: {
      'Authorization': \`Bearer \${process.env.airtableApiKey}\`
    }
  });

  const data = await response.json();
  const records = data.records;

  // Transform the data into a table-like object
  const tableData = records.reduce((acc, record) => {
    Object.keys(record.fields).forEach((key) => {
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(record.fields[key]);
    });
    return acc;
  }, {});

  return tableData;
}`;

    expect(parseIntegrationFn(js)).toEqual({
      name: 'getAirtableData',
      envVars: ['airtableApiKey'],
      params: ['baseId', 'tableId'],
      fnBody: `const response = await fetch(\`https://api.airtable.com/v0/\${baseId}/\${tableId}\`, {
    method: 'GET',
    headers: {
      'Authorization': \`Bearer \${process.env.airtableApiKey}\`
    }
  });

  const data = await response.json();
  const records = data.records;

  // Transform the data into a table-like object
  const tableData = records.reduce((acc, record) => {
    Object.keys(record.fields).forEach((key) => {
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(record.fields[key]);
    });
    return acc;
  }, {});

  return tableData;`,
    });
  });
});
