import {
  Action,
  ActionName,
  ActionParams,
  actions,
} from '@decipad/notebook-open-api';

// Function to map action parameters to the required format
const mapParametersToSchema = (parameters: ActionParams<ActionName>) => {
  const properties = Object.keys(parameters).reduce((acc, paramName) => {
    acc[paramName] = {
      type: parameters[paramName].schema.type,
      items: parameters[paramName].schema.items,
      description: parameters[paramName].description,
    };
    return acc;
  }, {});

  const required = Object.keys(parameters)
    .filter((paramName) => parameters[paramName].required)
    .map((paramName) => paramName);

  return {
    type: 'object',
    properties,
    required,
  };
};

// Function to build schema for a single action
const buildActionPath = (
  actionName: keyof typeof actions,
  action: Action<typeof actionName>
) => {
  // eslint-disable-next-line no-underscore-dangle
  const parameters = action.parameterSchema().shape;
  console.log(actionName);
  console.log(parameters);
  return {
    name: actionName,
    description: action.summary,
    // parameters: mapParametersToSchema(parameters || {}),
  };
};

// Main function to build paths for all actions
export const generateOpenAIFunctions = () => {
  return Object.keys(actions).map((actionName) =>
    buildActionPath(actionName, actions[actionName])
  );
};
