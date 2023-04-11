import { Value } from './types';
import { Unknown } from './Unknown';

export class ExternalValue implements Value {
  getData() {
    return Unknown;
  }
}
