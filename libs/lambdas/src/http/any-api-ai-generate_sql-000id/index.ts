import { Configuration, OpenAIApi } from 'openai';
import { runUserQuery } from '@decipad/backend-external-db';
import { getDefined } from '@decipad/utils';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import { resource } from '@decipad/backend-resources';
import { getAuthenticatedUser } from '@decipad/services/authentication';
import { thirdParty } from '@decipad/config';
import handle from '../handle';
import { ExternalDataSourceRecord } from '../../types';

const configuration = new Configuration({
  apiKey: thirdParty().openai.apiKey,
});

const openai = new OpenAIApi(configuration);

const mysqlSchemaQuery = `SELECT 
  c.TABLE_NAME, 
  c.COLUMN_NAME, 
  c.DATA_TYPE, 
  c.COLUMN_DEFAULT, 
  c.IS_NULLABLE,
  kcu.CONSTRAINT_NAME,
  kcu.REFERENCED_TABLE_NAME,
  kcu.REFERENCED_COLUMN_NAME
FROM 
  INFORMATION_SCHEMA.COLUMNS as c
LEFT JOIN 
  INFORMATION_SCHEMA.KEY_COLUMN_USAGE as kcu
ON 
  c.TABLE_NAME = kcu.TABLE_NAME 
  AND c.COLUMN_NAME = kcu.COLUMN_NAME
  AND c.TABLE_SCHEMA = kcu.TABLE_SCHEMA
WHERE 
  c.TABLE_SCHEMA = DATABASE();`;

type SchemaRes = { [k: string]: (string | null)[] };

const stringifySchemaRes = (schemaRes: SchemaRes): string => {
  const headers = Object.keys(schemaRes);
  // Get the number of rows based on the length of the first array in the object
  const numberOfRows = schemaRes[headers[0]].length;

  // Initialize the result string with the headers
  let result = `${headers.join('  ')}\n`;

  // Iterate over each row
  for (let i = 0; i < numberOfRows; i += 1) {
    // For each row, map each header to its corresponding value
    const row = headers.map((header) => schemaRes[header][i] ?? 'null');
    // Join the values with spaces and add to the result string
    result += `${row.join('  ')}\n`;
  }
  return result;
};

const notebook = resource('notebook');

const fetchExternalDataSource = async (
  id: string
): Promise<ExternalDataSourceRecord | undefined> => {
  const data = await tables();
  return data.externaldatasources.get({ id });
};

const createPrompt = (schemaString: string, prompt: string): string => {
  const commentedSchemaString = schemaString
    .split('\n')
    .map((l) => `# ${l}`)
    .join('\n');
  return `### MySQL tables, with their properties
#
${commentedSchemaString}
#
### A query to ${prompt}
SELECT
`;
};

export const handler = handle(async (event) => {
  const externalDataSourceId = getDefined(getDefined(event.pathParameters).id);
  const externalDataSource = await fetchExternalDataSource(
    externalDataSourceId
  );
  if (!externalDataSource) {
    throw Boom.notFound(
      `Could not find external data source with id ${externalDataSourceId}`
    );
  }

  await notebook.expectAuthorized({
    minimumPermissionType: 'READ',
    recordId: getDefined(externalDataSource?.padId),
    user: await getAuthenticatedUser(event),
  });

  let { body: requestBody } = event;
  if (event.isBase64Encoded && requestBody) {
    requestBody = Buffer.from(requestBody, 'base64').toString('utf8');
  }
  if (!requestBody) {
    throw Boom.notFound(`Missing request body`);
  }
  const schemaRes = (await runUserQuery(
    externalDataSource.externalId,
    mysqlSchemaQuery
  )) as SchemaRes;

  const schemaString = stringifySchemaRes(schemaRes);
  console.log('SCHEMA STRING');
  console.log(schemaString);

  const prompt = createPrompt(schemaString, requestBody);

  console.log('PROMPT');
  console.log(prompt);

  const completion = await openai.createCompletion({
    model: 'text-davinci-003',
    prompt,
    temperature: 0,
    max_tokens: 150,
    top_p: 1.0,
    frequency_penalty: 0.0,
    presence_penalty: 0.0,
    stop: ['#', ';'],
  });
  const sqlQuery = completion.data.choices[0].text;
  if (!sqlQuery) {
    throw Boom.internal(`Could not complete query`);
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      completion: `# ${requestBody}\nSELECT\n${sqlQuery};`,
    }),
  };
});
