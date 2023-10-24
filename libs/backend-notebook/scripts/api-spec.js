#!/usr/bin/env node
const { stringify } = require('yaml');
const process = require('node:process');

const domain = process.env.DECI_DOMAIN;
if (!domain) {
  // eslint-disable-next-line no-console
  console.error('Must have a DECI_DOMAIN env var');
  process.exit(1);
}

const apiBase = `${domain}/api/notebook`;

const spec = (paths, schemas) => ({
  openapi: '3.0.1',
  info: {
    title: 'Create and modify a Decipad notebook',
    description:
      'Create and modify a Decipad notebook where you can build a numerical model, adding and manipulating text, tables, data views, sliders',
    version: 'v1',
  },
  servers: [
    {
      url: apiBase,
    },
  ],
  paths,
  components: {
    schemas: {
      AppendResult: {
        type: 'object',
        properties: {
          createdElementId: {
            type: 'string',
          },
          createdElementType: {
            type: 'string',
          },
        },
      },
      AppendResults: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/AppendResult',
        },
      },
      AnyElement: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
          },
          type: {
            type: 'string',
          },
        },
      },
      TableHeaderElement: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
          },
          cellType: {
            type: 'object',
            properties: {
              kind: 'string',
            },
          },
          children: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
      ...schemas,
    },
  },
});

const commonResponses = {}; // TODO: fill this

const buildResponses = (responses) => ({
  ...commonResponses,
  ...Object.fromEntries(
    Object.entries(responses).map(([responseName, response]) => {
      const r = {
        ...response,
      };
      if (response.schemaName) {
        r.schema = {
          $ref: `#/components/schemas/${response.schemaName}`,
        };
      }
      return [responseName, r];
    })
  ),
});

const buildRequestBody = (requestBody) => {
  if (requestBody) {
    return {
      content: {
        'application/json': requestBody,
      },
    };
  }
};

const buildActionPath = (actionName, actionDef) => {
  // eslint-disable-next-line no-console
  return {
    [`/api/notebook/${actionName}`]: {
      post: {
        summary: actionDef.summary,
        description: actionDef.description,
        operationId: actionName,
        responses: buildResponses(actionDef.responses),
        requestBody: buildRequestBody(actionDef.requestBody),
      },
    },
  };
};

const { actions } = require('../build/index');

const buildPaths = () => {
  const actionNames = Object.keys(actions);
  return actionNames.map((actionName) =>
    buildActionPath(actionName, actions[actionName])
  );
};

const buildSchema = (actionName, actionDef, schemas) => {
  const { responses } = actionDef;
  if (responses) {
    for (const resp of Object.values(responses)) {
      const { schema, schemaName } = resp;
      if (schemaName && schema) {
        // eslint-disable-next-line no-param-reassign
        schemas[schemaName] = schema;
      }
    }
  }
};

const buildSchemas = () => {
  const schemas = {};
  // eslint-disable-next-line guard-for-in
  for (const actionName of Object.keys(actions)) {
    buildSchema(actionName, actions[actionName], schemas);
  }
  return schemas;
};

process.stdout.write(stringify(spec(buildPaths(), buildSchemas())));
