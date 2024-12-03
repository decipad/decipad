import Mustache from 'mustache';

const valuesToFunctions = (
  values: Record<string, string>
): Record<string, () => string> =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      () => value.toString(),
    ])
  );

export const applyToTemplate = (
  template: string,
  values: Record<string, string>
) => {
  const mustacheTemplate = Mustache.parse(template);
  for (const elem of mustacheTemplate) {
    const [type, varName] = elem;
    if (type === 'name') {
      if (!values[varName.split('.')[0]]) {
        throw new Error(`Variable ${varName} not found in values.`);
      }
    }
  }
  return Mustache.render(template, valuesToFunctions(values), undefined);
};
