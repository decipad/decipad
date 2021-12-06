import { F, U, u } from '../utils';
import { convertBetweenUnits, normalizeUnitName, prettyUnits } from '.';

describe('convert', () => {
  it('throws when from unit is unknown', () => {
    expect(() => convertBetweenUnits(F(1), U('apples'), U('meters'))).toThrow(
      "Don't know how to convert between apples and meters"
    );
  });

  it('throws when to unit is unknown', () => {
    expect(() => convertBetweenUnits(F(1), U('meters'), U('jeeters'))).toThrow(
      "Don't know how to convert between meters and jeeters"
    );
  });

  it('should pluralize', () => {
    // are is pluralized as `is`
    // but for us are is a unit of measure
    expect(normalizeUnitName('are')).toMatch('are');
    expect(normalizeUnitName('Meter')).toMatch('meter');
    expect(normalizeUnitName('meters')).toMatch('meter');
    expect(normalizeUnitName('s')).toMatch('s');
    expect(normalizeUnitName('h')).toMatch('h');
    expect(normalizeUnitName('seconds')).toMatch('second');
    expect(normalizeUnitName('sec')).toMatch('sec');
  });

  it('should be pretty', () => {
    expect(prettyUnits(F(1), u('meter'))).toMatch('1 m');
    expect(prettyUnits(F(1), u('squaremeter'))).toMatch('1 m²');
    expect(prettyUnits(F(1), u('squarekilometre'))).toMatch('1 km²');
    expect(prettyUnits(F(1), u('squaremile'))).toMatch('1 sq mi');
    expect(prettyUnits(F(1), u('squareyard'))).toMatch('1 sq yd');
    expect(prettyUnits(F(1), u('squarefoot'))).toMatch('1 sq ft');
    expect(prettyUnits(F(1), u('squareinch'))).toMatch('1 sq in');
    expect(prettyUnits(F(1), u('euro'))).toMatch('1 €');
    expect(prettyUnits(F(1), u('angstrom'))).toMatch('1 Å');
    expect(prettyUnits(F(1), u('usdollar'))).toMatch('1 $');
    expect(prettyUnits(F(1), u('britishpound'))).toMatch('£1');
    expect(prettyUnits(F(1, 4), u('britishpound'))).toMatch('£0.25');
    expect(prettyUnits(F(1000000), u('britishpound'))).toMatch('£1000000');
  });

  it('converts between the same unit', () => {
    expect(convertBetweenUnits(F(1), U('meters'), U('meters'))).toMatchObject(
      F(1)
    );
    expect(convertBetweenUnits(F(1), U('meter'), U('meters'))).toMatchObject(
      F(1)
    );
    expect(convertBetweenUnits(F(1), U('meters'), U('meter'))).toMatchObject(
      F(1)
    );
    expect(convertBetweenUnits(F(1), U('meters'), U('m'))).toMatchObject(F(1));
    expect(convertBetweenUnits(F(1), U('m'), U('meters'))).toMatchObject(F(1));
    expect(convertBetweenUnits(F(1), U('m'), U('metres'))).toMatchObject(F(1));
    expect(convertBetweenUnits(F(567), U('seconds'), U('sec'))).toMatchObject(
      F(567)
    );
    expect(convertBetweenUnits(F(420), U('s'), U('sec'))).toMatchObject(F(420));
  });

  it('converts between unknown units if they are the same', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U('bananas', { known: false }),
        U('bananas', { known: false })
      )
    ).toMatchObject(F(2));
  });

  it('throws if units are not of the same base quantity', () => {
    expect(() => convertBetweenUnits(F(1), U('meters'), U('grams'))).toThrow(
      "Don't know how to convert between meters and grams"
    );
  });

  it('converts between length units', () => {
    expect(convertBetweenUnits(F(2), U('meters'), U('inches'))).toMatchObject(
      F(393701, 5000)
    );
    expect(
      convertBetweenUnits(F(787402, 10000), U('inches'), U('metres'))
    ).toMatchObject(F(2));
    expect(convertBetweenUnits(F(2), U('meter'), U('angstroms'))).toMatchObject(
      F(2e10)
    );
    expect(convertBetweenUnits(F(2e10), U('angstroms'), U('m'))).toMatchObject(
      F(2)
    );
    expect(
      convertBetweenUnits(F(2000000), U('meters'), U('miles'))
    ).toMatchObject(F(2000000, 1609));
    expect(
      convertBetweenUnits(F(1243, 1000), U('mile'), U('meter'))
    ).toMatchObject(F(1999987, 1000));
    expect(convertBetweenUnits(F(20), U('feet'), U('miles'))).toMatchObject(
      F(20000, 5279129)
    );
    expect(
      convertBetweenUnits(F(20), U('smoot'), U('angstroms'))
    ).toMatchObject(F(340400000000));
    expect(convertBetweenUnits(F(20), U('nmi'), U('miles'))).toMatchObject(
      F(37040, 1609)
    );
    expect(convertBetweenUnits(F(20), U('furlong'), U('yard'))).toMatchObject(
      F(4400)
    );
    expect(convertBetweenUnits(F(4400), U('yard'), U('furlong'))).toMatchObject(
      F(20)
    );
    expect(convertBetweenUnits(F(2), U('angstroms'), U('feet'))).toMatchObject(
      F(3281, 5000000000000)
    );
  });

  it('converts between volume units', () => {
    expect(
      convertBetweenUnits(F(2), U('cubicmeters'), U('liters'))
    ).toMatchObject(F(2000, 1));
    expect(
      convertBetweenUnits(F(2000), U('liters'), U('cubicmeters'))
    ).toMatchObject(F(2));
  });

  it('converts areas', () => {
    expect(convertBetweenUnits(F(1), U('hectare'), U('m2'))).toEqual(F(10000));
    expect(convertBetweenUnits(F(1), U('acre'), U('m2'))).toEqual(
      F(404686, 100)
    );
    expect(convertBetweenUnits(F(100), U('m2'), U('a'))).toEqual(F(1));
    expect(convertBetweenUnits(F(1), U('m2'), U('are'))).toEqual(F(1, 100));
    expect(
      convertBetweenUnits(F(2589988110336, 1000000), U('m2'), U('sqmi'))
    ).toEqual(F(1));
    expect(convertBetweenUnits(F(1000000), U('m²'), U('km²'))).toEqual(F(1));
    expect(
      convertBetweenUnits(F(83612736, 100000000), U('m2'), U('sqyd'))
    ).toEqual(F(1));
    expect(
      convertBetweenUnits(F(9290304, 100000000), U('m2'), U('sqft'))
    ).toEqual(F(1));
    expect(convertBetweenUnits(F(1), U('sqyd'), U('sqft'))).toEqual(F(9));
    expect(convertBetweenUnits(F(1), U('sqft'), U('sqin'))).toEqual(F(144));
  });

  it('converts between pressure units', () => {
    expect(
      convertBetweenUnits(F(2), U('atmosphere'), U('pascal'))
    ).toMatchObject(F(202650, 1));
    expect(
      convertBetweenUnits(F(202650), U('pascal'), U('atmosphere'))
    ).toMatchObject(F(2));
    expect(convertBetweenUnits(F(2), U('atmosphere'), U('bar'))).toMatchObject(
      F(4053, 2000)
    );
    expect(
      convertBetweenUnits(F(20265, 10000), U('bar'), U('atmosphere'))
    ).toMatchObject(F(2));
    expect(convertBetweenUnits(F(2), U('atm'), U('mmhg'))).toMatchObject(
      F(1520)
    );
    expect(convertBetweenUnits(F(1520), U('mmhg'), U('atm'))).toMatchObject(
      F(2)
    );
    expect(convertBetweenUnits(F(1520), U('torr'), U('atm'))).toMatchObject(
      F(2)
    );
    expect(
      convertBetweenUnits(F(14696, 1000), U('psi'), U('atm'))
    ).toMatchObject(F(1));
    expect(convertBetweenUnits(F(29, 10), U('bar'), U('psi'))).toMatchObject(
      F(852368, 20265)
    );
  });

  it('converts between energy units', () => {
    expect(convertBetweenUnits(F(2), U('joules'), U('calories'))).toMatchObject(
      F(250, 523)
    );
    expect(
      convertBetweenUnits(
        F(4780114722753346, 1000000000000000),
        U('calorie'),
        U('joule')
      )
    ).toMatchObject(F(1249999999999999979n, 62500000000000000n));
  });

  it('converts between mass units', () => {
    expect(convertBetweenUnits(F(2), U('pounds'), U('gram'))).toMatchObject(
      F(181437, 200)
    );
    expect(
      convertBetweenUnits(F(907185, 1000), U('grams'), U('pound'))
    ).toMatchObject(F(2));
    expect(convertBetweenUnits(F(2), U('ounces'), U('grams'))).toMatchObject(
      F(56699, 1000)
    );
    expect(
      convertBetweenUnits(F(56699, 1000), U('grams'), U('ounces'))
    ).toMatchObject(F(2));
    expect(convertBetweenUnits(F(2), U('tons'), U('grams'))).toMatchObject(
      F(2e6)
    );
    expect(convertBetweenUnits(F(2e6), U('grams'), U('tons'))).toMatchObject(
      F(2)
    );
  });

  it('converts between temperature units', () => {
    expect(
      convertBetweenUnits(F(2000), U('celsius'), U('kelvin'))
    ).toMatchObject(F(45463, 20));
    expect(
      convertBetweenUnits(F(227315, 100), U('kelvin'), U('celsius'))
    ).toMatchObject(F(2000));
    expect(
      convertBetweenUnits(F(2000), U('fahrenheit'), U('kelvin'))
    ).toMatchObject(F(81989, 60));
    expect(
      convertBetweenUnits(F(136648445, 100000), U('kelvin'), U('fahrenheit'))
    ).toMatchObject(F(200000201, 100000));
  });

  it('converts between time units', () => {
    expect(
      convertBetweenUnits(F(120), U('seconds'), U('minutes'))
    ).toMatchObject(F(2));
    expect(
      convertBetweenUnits(F(5, 10), U('minute'), U('second'))
    ).toMatchObject(F(30));
    expect(
      convertBetweenUnits(F(5400), U('seconds'), U('hours'))
    ).toMatchObject(F(15, 10));
    expect(
      convertBetweenUnits(F(75, 100), U('hours'), U('minutes'))
    ).toMatchObject(F(45));
    expect(convertBetweenUnits(F(2), U('weeks'), U('days'))).toMatchObject(
      F(14)
    );
    expect(convertBetweenUnits(F(14), U('days'), U('weeks'))).toMatchObject(
      F(2)
    );
    expect(convertBetweenUnits(F(2), U('months'), U('years'))).toMatchObject(
      F(2).div(12)
    );
    expect(convertBetweenUnits(F(1), U('year'), U('months'))).toMatchObject(
      F(12)
    );
    expect(convertBetweenUnits(F(1), U('h'), U('s'))).toMatchObject(F(3600));
    expect(convertBetweenUnits(F(1), U('min'), U('sec'))).toMatchObject(F(60));
  });

  it('converts between information units', () => {
    expect(convertBetweenUnits(F(2), U('bytes'), U('bit'))).toMatchObject(
      F(16)
    );
    expect(convertBetweenUnits(F(16), U('bits'), U('byte'))).toMatchObject(
      F(2)
    );
  });

  it('can convert between known units with negative exponent', () => {
    expect(
      convertBetweenUnits(
        F(100),
        U('feet', { exp: -1n }),
        U('meters', { exp: -1n })
      )
    ).toMatchObject(F(3281, 10));
  });

  it('can convert between known units with negative exponent (2)', () => {
    expect(
      convertBetweenUnits(
        F(120),
        U('minute', { exp: -1n }),
        U('second', { exp: -1n })
      )
    ).toMatchObject(F(2));
  });

  it('can convert between known units with negative exponent (3)', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U('second', { exp: -1n }),
        U('minute', { exp: -1n })
      )
    ).toMatchObject(F(120));
  });

  it('can convert between known units with negative exponent (4)', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U('minute', { exp: -1n }),
        U('minute', { exp: -1n })
      )
    ).toMatchObject(F(2));
  });

  it('can convert between complex units (1)', () => {
    expect(convertBetweenUnits(F(100), U('joules'), U('joules'))).toMatchObject(
      F(100)
    );
  });

  it('can convert between complex units (2)', () => {
    expect(
      convertBetweenUnits(F(100), U('joules'), U('calories'))
    ).toMatchObject(F(12500, 523));
  });

  it('can convert between complex units (3)', () => {
    expect(
      convertBetweenUnits(
        F(100),
        U([u('joules'), u('m', { exp: -1n })]),
        U([u('calories'), u('foot', { exp: -1n })])
      )
    ).toMatchObject(F(12500000, 1715963));
  });

  it('can convert mixed known and unknown units (1)', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U([u('bananas', { known: false }), u('second', { exp: -1n })]),
        U([u('bananas', { known: false }), u('minute', { exp: -1n })])
      )
    ).toMatchObject(F(120));
  });

  it('can convert mixed known and unknown units (2)', () => {
    expect(
      convertBetweenUnits(
        F(120),
        U([u('bananas', { known: false }), u('minute', { exp: -1n })]),
        U([u('bananas', { known: false }), u('second', { exp: -1n })])
      )
    ).toMatchObject(F(2));
  });

  it('can convert between units with multipliers', () => {
    expect(
      convertBetweenUnits(
        F(1),
        U([u('meters', { multiplier: 1000 })]),
        U([u('meters', { multiplier: 1 })])
      )
    ).toMatchObject(F(1000));
  });

  it('can convert between units with multipliers expoentiated', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U([u('meters', { multiplier: 1000, exp: 2n })]),
        U([u('meters', { multiplier: 1, exp: 2n })])
      )
    ).toMatchObject(F(2_000_000));
  });

  it('can convert between units with multipliers negatively expoentiated', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U([u('meters', { multiplier: 1000, exp: -2n })]),
        U([u('meters', { multiplier: 1, exp: -2n })])
      )
    ).toMatchObject(F(2, 1000000));
  });

  it('can convert complex units with multipliers negatively expoentiated', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U([u('grams'), u('meter', { exp: -1n }), u('second', { exp: -1n })]),
        U([u('grams'), u('meter', { exp: -1n }), u('second', { exp: -1n })])
      )
    ).toMatchObject(F(2));
  });

  it('expands on conversion', () => {
    expect(
      convertBetweenUnits(
        F(2),
        U('newton'),
        U([u('grams'), u('meter', { exp: 1n }), u('second', { exp: -2n })])
      )
    ).toMatchObject(F(2000));
  });

  it('converts between cubic meters and liters', () => {
    expect(
      convertBetweenUnits(F(2), U('meters', { exp: 3n }), U('liters'))
    ).toMatchObject(F(2000));
  });
});
