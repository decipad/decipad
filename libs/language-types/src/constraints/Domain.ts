import DeciNumber from '@decipad/number';
import { LogicNumber } from './types';

export interface Domain {
  readonly type: 'domain';
  readonly min: LogicNumber;
  readonly max: LogicNumber;

  isMember(v: DeciNumber): boolean;

  add(d2: Domain): Domain;
  sub(d2: Domain): Domain;
  mul(d2: Domain): Domain;
  div(d2: Domain): Domain;
}

export const isDomain = (thing: unknown): thing is Domain =>
  thing != null &&
  typeof thing === 'object' &&
  (thing as Domain).type === 'domain';
