import { SerializedType, Result } from '@decipad/computer';

export interface AvailableIdentifier {
  name: string;
  blockId: string;
  type?: SerializedType;
  value?: Result.OneResult;
  subIdentifiers: AvailableIdentifier[];
}
