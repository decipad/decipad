import { BehaviorSubject } from 'rxjs';
import { IdentifiedError, IdentifiedResult } from '../types';

export type BlockResultStream = BehaviorSubject<
  IdentifiedResult | IdentifiedError
>;
