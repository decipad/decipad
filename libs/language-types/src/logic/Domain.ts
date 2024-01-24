import DeciNumber from '@decipad/number';
import type { LogicNumber } from './types';

export interface DomainObject {
  readonly type: 'domain';
  readonly min: LogicNumber;
  readonly max: LogicNumber;

  isMember(v: DeciNumber): boolean;

  add(d2: Domain): Domain;
  sub(d2: Domain): Domain;
  mul(d2: Domain): Domain;
  div(d2: Domain): Domain;
}

export type Domain = DomainObject | false;

export const isDomain = (thing: unknown): thing is Domain =>
  thing != null &&
  typeof thing === 'object' &&
  (thing as DomainObject).type === 'domain';
