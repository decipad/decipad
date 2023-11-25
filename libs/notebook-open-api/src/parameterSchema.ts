import { zodToJsonSchema } from 'zod-to-json-schema';
import { CustomAction } from './actions';

export const parameterSchema = <
  Args extends Record<string, unknown> = Record<string, unknown>,
  Ret = unknown
>(
  action: CustomAction<Args, Ret>
) => {
  return zodToJsonSchema(action.parameterSchema(), { target: 'openApi3' });
};
