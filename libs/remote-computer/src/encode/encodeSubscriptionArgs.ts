import type { Result } from '@decipad/language-interfaces';
import type {
  ListenerMethodName,
  ListenerMethodParams,
  SerializedSubscriptionParams,
} from '../types';
import { encodeResult } from './encodeResult';

export const encodeSubscriptionArgs = async <
  TMethodName extends ListenerMethodName
>(
  methodName: TMethodName,
  params: ListenerMethodParams<TMethodName>
): Promise<SerializedSubscriptionParams<TMethodName>> => {
  switch (methodName) {
    case 'explainDimensions$': {
      return encodeResult(params[0] as Result.Result) as unknown as Promise<
        SerializedSubscriptionParams<TMethodName>
      >;
    }
  }
  return params as SerializedSubscriptionParams<TMethodName>;
};
