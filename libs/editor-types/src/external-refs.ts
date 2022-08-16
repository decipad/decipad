import type { InjectableExternalData } from '@decipad/computer';

type OnChangeCallback = () => void;

type Unsubscribe = () => void;

export type ExternalRefs = Map<string, InjectableExternalData> & {
  onChange: (cb: OnChangeCallback) => Unsubscribe;
};
