import { getEnvVarsFromJs } from './getEnvVarsFromJS';

describe('getEnvVarsFromJs', () => {
  test('whatever', () => {
    const js = `const response = await fetch(\`https://api.airtable.com/v0/$\{process.env.airtableBaseId}/$\{process.env.airtableTableName}\`, {
      method: 'GET',
      headers: {
        'Authorization': \`Bearer $\{process.env.airtableApiKey}\`
      }
    });
    
    return await response.json();`;
    expect(getEnvVarsFromJs(js)).toEqual(
      new Set(['airtableBaseId', 'airtableTableName', 'airtableApiKey'])
    );
  });
});
