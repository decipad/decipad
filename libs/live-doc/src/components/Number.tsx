import Fraction from 'fraction.js';
import { useCallback, ChangeEvent } from 'react';
import { buildType, FractionValue } from '@decipad/language';
import {
  LiveDocComponent,
  LiveDocReactComponent,
  LiveDocReactComponentProps,
} from '../interface';

const NumberComponent: LiveDocReactComponent = (
  props: LiveDocReactComponentProps
) => {
  const { value, onChange } = props;
  const onInputChange = useCallback((event: ChangeEvent) => {
    onChange(FractionValue.fromValue(new Fraction(event?.target.value)));
  }, []);

  return (
    <input
      type="number"
      value={(value.getData() as Fraction).valueOf()}
      onChange={onInputChange}
    />
  );
};

export const Number: LiveDocComponent = {
  name: '@decipad/number',
  type: buildType.number(),
  component: NumberComponent,
};
