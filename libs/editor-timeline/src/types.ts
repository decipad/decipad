import { SerializedType } from '@decipad/computer';

export interface IdentifierWithPerhapsColumnId {
  name: string;
  type: SerializedType;
  blockId?: string;
}

export interface Identifier {
  name: string;
  type: SerializedType;
  blockId: string;
}
