import {
  Action,
  ActionName,
  ActionParams,
  actions,
} from '@decipad/notebook-open-api';
import OpenAI from 'openai';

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
  return {
    type: 'function',
    function: {
      name: actionName,
      description: action.summary,
      parameters: mapParametersToSchema(action.parameters),
    },
  };
};

// Main function to build paths for all actions
export const generateOpenAIFunctions =
  (): OpenAI.Beta.Assistants.AssistantUpdateParams.AssistantToolsFunction[] => {
    return Object.keys(actions).map((actionName) =>
      buildActionPath(actionName, actions[actionName])
    );
  };
