import { SerializedType } from '@decipad/computer';

export interface CoercibleType {
  type: SerializedType;
  coerced: string;
}
