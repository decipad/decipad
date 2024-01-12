import { N } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { constraints } from '@decipad/language-types';
import { makeDomain } from './Domain';

describe('Domain', () => {
  it('should be able to add', () => {
    const d1 = makeDomain(N(1), N(3));
    const d2 = makeDomain(N(4), N(6));
    const d3 = d1.add(d2);
    expect(d3.toString()).toEqual('[5,9]');
  });

  it('should be able to sub', () => {
    const d1 = makeDomain(N(1), N(3));
    const d2 = makeDomain(N(4), N(6));
    const d3 = d1.sub(d2);
    expect(d3.toString()).toEqual('[-5,-1]');
  });

  it('should be able to mul', () => {
    const d1 = makeDomain(N(1), N(3));
    const d2 = makeDomain(N(4), N(6));
    const d3 = d1.mul(d2);
    expect(d3.toString()).toEqual('[4,18]');
  });

  it('should be able to div', () => {
    const d1 = makeDomain(N(1), N(3));
    const d2 = makeDomain(N(4), N(6));
    const d3 = d1.div(d2);
    expect(d3.toString()).toEqual('[0.1(6),0.75]');
  });

  it('should be able to isMember', () => {
    const d1 = makeDomain(N(1), N(3));
    expect(d1.isMember(N(2))).toEqual(true);
    expect(d1.isMember(N(4))).toEqual(false);
  });

  it('should be able to handle infinity', () => {
    const d1 = makeDomain(N(1), constraints.inf);
    const d2 = makeDomain(N(4), N(6));
    const d3 = d1.div(d2);
    expect(d3.toString()).toEqual('[0.1(6),Symbol(+INFINITY)]');
  });
});
