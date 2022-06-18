import { fromJS } from '../../interpreter/Value';
import { trignometricOperators as operators } from './trignometric-operators';

it('sin', () => {
  expect(operators.sin.fn?.([fromJS(1)])).toMatchInlineSnapshot(`
    BooleanValue {
      "value": true,
    }
  `);
});
