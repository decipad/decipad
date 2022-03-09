import { SerializedType } from '@decipad/language';
import { DisplayProps, specFromType } from './plotUtils';

const defaultDisplayProps: DisplayProps = {
  sourceVarName: '',
  xColumnName: '',
  yColumnName: '',
  sizeColumnName: '',
  colorColumnName: '',
  thetaColumnName: '',
  markType: 'bar',
};

const displayProps = (props: Partial<DisplayProps> = {}): DisplayProps => {
  return {
    ...defaultDisplayProps,
    ...props,
  };
};

const tableType: SerializedType = {
  kind: 'table',
  tableLength: 3,
  indexName: 'index',
  columnTypes: [
    { kind: 'string' },
    { kind: 'date', date: 'year' },
    { kind: 'date', date: 'month' },
    { kind: 'date', date: 'day' },
    { kind: 'date', date: 'hour' },
    { kind: 'date', date: 'minute' },
    { kind: 'date', date: 'second' },
    { kind: 'date', date: 'millisecond' },
  ],
  columnNames: [
    'index',
    'date-year',
    'date-month',
    'date-day',
    'date-hour',
    'date-minute',
    'date-second',
    'date-millisecond',
  ],
};

describe('specFromType', () => {
  it('returns no spec if no type is provided', () => {
    expect(specFromType(undefined, displayProps())).toBeUndefined();
  });

  it('returns no spec if anything other than a table is provided', () => {
    const type: SerializedType = { kind: 'number', unit: null };
    expect(specFromType(type, displayProps())).toBeUndefined();
  });

  it('returns a default spec with default display props', () => {
    expect(specFromType(tableType, displayProps())).toMatchObject({
      data: {
        name: 'table',
      },
      encoding: {},
      mark: {
        tooltip: true,
        type: 'bar',
      },
    });
  });

  it('changes spec mark type accordingly', () => {
    expect(
      specFromType(tableType, displayProps({ markType: 'area' }))
    ).toMatchObject({
      data: {
        name: 'table',
      },
      encoding: {},
      mark: {
        tooltip: true,
        type: 'area',
      },
    });
  });

  it('xColumnName', () => {
    expect(
      specFromType(tableType, displayProps({ xColumnName: 'index' }))
    ).toMatchObject({
      data: {
        name: 'table',
      },
      encoding: {
        x: {
          field: 'index',
          timeUnit: undefined,
          title: 'index',
          type: 'nominal',
        },
      },
      mark: {
        tooltip: true,
        type: 'bar',
      },
    });
  });

  it('yColumnName', () => {
    expect(
      specFromType(tableType, displayProps({ yColumnName: 'index' }))
    ).toMatchObject({
      data: {
        name: 'table',
      },
      encoding: {
        y: {
          field: 'index',
          title: 'index',
        },
      },
      mark: {
        tooltip: true,
        type: 'bar',
      },
    });
  });

  it('sizeColumnName', () => {
    expect(
      specFromType(tableType, displayProps({ sizeColumnName: 'index' }))
    ).toMatchObject({
      data: {
        name: 'table',
      },
      encoding: {
        size: {
          field: 'index',
          title: 'index',
        },
      },
      mark: {
        tooltip: true,
        type: 'bar',
      },
    });
  });

  it('colorColumnName', () => {
    expect(
      specFromType(tableType, displayProps({ colorColumnName: 'index' }))
    ).toMatchObject({
      data: {
        name: 'table',
      },
      encoding: {
        color: {
          field: 'index',
          title: 'index',
        },
      },
      mark: {
        tooltip: true,
        type: 'bar',
      },
    });
  });

  it('thetaColumnName', () => {
    expect(
      specFromType(tableType, displayProps({ thetaColumnName: 'index' }))
    ).toMatchObject({
      data: {
        name: 'table',
      },
      encoding: {
        theta: {
          field: 'index',
          title: 'index',
        },
      },
      mark: {
        tooltip: true,
        type: 'bar',
      },
    });
  });

  it.each(['year', 'month', 'day', 'hour', 'minute', 'second', 'millisecond'])(
    'supports %s time units',
    (unit) => {
      const expectedDateUnitToVegaTimeUnit: Record<string, string> = {
        year: 'utcyear',
        month: 'utcyearmonth',
        day: 'utcyearmonthdate',
        hour: 'utcyearmonthdatehours',
        minute: 'utcyearmonthdatehoursminutes',
        second: 'utcyearmonthdatehoursminutesseconds',
        millisecond: 'utcyearmonthdatehoursminutessecondsmilliseconds',
      };
      expect(
        specFromType(tableType, displayProps({ xColumnName: `date-${unit}` }))
      ).toMatchObject({
        data: {
          name: 'table',
        },
        encoding: {
          x: {
            field: `date-${unit}`,
            timeUnit: expectedDateUnitToVegaTimeUnit[unit],
            title: `date-${unit}`,
            type: 'temporal',
          },
        },
        mark: {
          tooltip: true,
          type: 'bar',
        },
      });
    }
  );
});

// describe('resultToPlotResultData', () => {});
