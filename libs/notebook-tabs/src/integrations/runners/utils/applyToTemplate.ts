import Mustache from 'mustache';
import { SerializedType } from '@decipad/language-interfaces';
import { getVariablesFromComputer } from '@decipad/computer-utils';
import { identity } from '@decipad/utils';
import { format } from 'date-fns';

const valueToString = (
  varName: string,
  type: SerializedType,
  value: unknown
) => {
  switch (typeof value) {
    case 'string': {
      return `'${value.replace(/'/g, "''")}'`;
    }
    case 'number':
    case 'boolean': {
      return value.toString();
    }
    case 'object': {
      if (value instanceof Date && type.kind === 'date') {
        return format(value, "yyyy-MM-dd'T'HH:mm:ss");
      }
      throw new Error(
        `Variable ${varName} has a type that is not supported when translating to SQL.`
      );
    }
    default: {
      throw new Error(
        `Variable ${varName} has a type that is not supported when translating to SQL.`
      );
    }
  }
};

const valuesToFunctions = (
  values: ReturnType<typeof getVariablesFromComputer>
): Record<string, () => unknown> =>
  Object.fromEntries(
    Object.entries(values).map(([name, { type, value }]) => [
      name,
      () => valueToString(name, type, value),
    ])
  );

export const applyToTemplate = (
  template: string,
  values: ReturnType<typeof getVariablesFromComputer>
) => {
  const mustacheTemplate = Mustache.parse(template);
  for (const elem of mustacheTemplate) {
    const [type, varName] = elem;
    if (type === 'name') {
      if (!values[varName]) {
        throw new Error(`Variable ${varName} not found in values.`);
      }
    }
  }
  return Mustache.render(template, valuesToFunctions(values), undefined, {
    escape: identity, // disables HTML-escaping of variable values
  });
};

export const getTemplateVariables = (template: string): Array<string> => {
  const mustacheTemplate = Mustache.parse(template);
  return mustacheTemplate
    .filter(([type]) => type === 'name')
    .map(([, name]) => name);
};
