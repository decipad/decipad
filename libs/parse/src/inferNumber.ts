import { Computer, parseOneExpression } from '@decipad/computer';
import { CoercibleType } from './types';

export const inferNumber = async (
  computer: Computer,
  text: string
): Promise<CoercibleType | undefined> => {
  try {
    const exp = parseOneExpression(text);
    const type = await computer.expressionType(exp);
    if ((await type).kind === 'number') {
      return {
        type,
        coerced: text,
      };
    }
  } catch (err) {
    // do nothing
  }

  return undefined;
};
