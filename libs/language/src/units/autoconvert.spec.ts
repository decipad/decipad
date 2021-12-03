import { fromJS } from '../interpreter/Value';
import { F, U, u } from '../utils';
import { number } from '../type/build';
import { autoconvertArguments, autoconvertResult } from './autoconvert';

describe('autoconvert arguments', () => {
  it('autoconverts unitless argument', () => {
    expect(autoconvertArguments([fromJS(F(2))], [number()])).toMatchObject([
      fromJS(F(2)),
    ]);
  });

  it('autoconverts unitful (standard unit) argument', () => {
    expect(
      autoconvertArguments([fromJS(F(2))], [number(U('meter'))])
    ).toMatchObject([fromJS(F(2))]);
  });

  it('autoconverts unitful (standard unit and multiplier) argument', () => {
    expect(
      autoconvertArguments(
        [fromJS(F(2))],
        [number(U('meter', { multiplier: 100 }))]
      )
    ).toMatchObject([fromJS(F(200))]);
  });

  it('autoconverts expandable (but standard) units', () => {
    // 2 newton/meter^2 = 2 kilograms.second^-2.meter^-1 = 2000 grams.second^-2.meter^-1
    expect(
      autoconvertArguments(
        [fromJS(F(2))],
        [number(U([u('newton'), u('meter', { exp: -2 })]))]
      )
    ).toMatchObject([fromJS(F(2000))]);
  });

  it('autoconverts expandable (but standard) units (2)', () => {
    // 2 bar
    expect(autoconvertArguments([fromJS(2)], [number(U('bar'))])).toMatchObject(
      [fromJS(200_000_000)]
    );
  });

  it('autoconverts non-scalar units', () => {
    expect(autoconvertResult(fromJS(2), number(U('fahrenheit')))).toMatchObject(
      fromJS(F(256483, 1000))
    );
  });
});

describe('autoconvert result', () => {
  it('autoconverts unitless result', () => {
    expect(autoconvertResult(fromJS(F(2)), number())).toMatchObject(
      fromJS(F(2))
    );
  });

  it('autoconverts unitful (standard unit) argument', () => {
    expect(autoconvertResult(fromJS(F(2)), number(U('meter')))).toMatchObject(
      fromJS(F(2))
    );
  });

  it('autoconverts unitful (standard unit and multiplier) argument', () => {
    expect(
      autoconvertResult(fromJS(F(2)), number(U('meter', { multiplier: 100 })))
    ).toMatchObject(fromJS(F(1, 50)));
  });

  it('autoconverts from expandable (but standard) units (2)', () => {
    // 1 newton/meter^2 + 2 bar
    expect(
      autoconvertResult(fromJS(200_000_000), number(U('bar')))
    ).toMatchObject(fromJS(F(2)));
  });

  it('autoconverts non-scalar units', () => {
    expect(
      autoconvertResult(fromJS(F(256483, 1000)), number(U('fahrenheit')))
    ).toMatchObject(fromJS(F(2)));
  });
});
