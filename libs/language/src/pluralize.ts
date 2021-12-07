import pluralize, { singular, plural, addIrregularRule } from 'pluralize';
import * as LenghtUnits from './units/length-units';

//
// lenght
//
LenghtUnits.units.map((unit) =>
  (unit.abbreviations || []).forEach((abbr) => {
    addIrregularRule(abbr.toLowerCase(), abbr.toLowerCase());
  })
);

addIrregularRule('calorie', 'calories');
addIrregularRule('celsius', 'celsius');
addIrregularRule('USD', 'USD');
addIrregularRule('EUR', 'EUR');
addIrregularRule('are', 'are');
addIrregularRule('s', 's');

export default pluralize;
export { singular, plural };
