import pluralize, { singular, plural, addIrregularRule } from 'pluralize';
import * as LenghtUnits from './units/length-units';
import * as AreaUnits from './units/area-units';

//
// lenght
//
[LenghtUnits, AreaUnits].map(function Iter(x) {
  x.units.map((unit) =>
    (unit.abbreviations || []).forEach((abbr) => {
      addIrregularRule(abbr.toLowerCase(), abbr.toLowerCase());
    })
  );
});

addIrregularRule('calorie', 'calories');
addIrregularRule('celsius', 'celsius');
addIrregularRule('USD', 'USD');
addIrregularRule('EUR', 'EUR');
addIrregularRule('are', 'are');
addIrregularRule('s', 's');

export default pluralize;
export { singular, plural };
