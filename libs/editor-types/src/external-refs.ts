import type { InjectableExternalData } from '@decipad/computer';

export type ExternalRefMap = Map<string, InjectableExternalData>;

export type OnChangeExternalRefMapCallback = (
  newVersion: ExternalRefMap
) => void;

export type Unsubscribe = () => void;

export type ExternalRefs = ExternalRefMap & {
  onChange: (cb: OnChangeExternalRefMapCallback) => Unsubscribe;
};
