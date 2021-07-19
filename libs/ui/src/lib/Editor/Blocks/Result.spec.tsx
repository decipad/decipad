import { render } from 'test-utils';
import { Type, AST } from '@decipad/language';
import { ResultContent, ResultNumber } from './Result.component';

const nullPos = null as any;
const meters: AST.Unit[] = [
  {
    unit: 'meter',
    exp: 1,
    known: true,
    multiplier: 1,
    start: nullPos,
    end: nullPos,
  },
];

describe('Result', () => {
  it('renders numbers', () => {
    const { container } = render(
      <ResultContent type={Type.Number} value={123} />
    );
    expect(container).toMatchSnapshot();
  });

  it('renders numbers with units', () => {
    const { container } = render(
      <ResultContent
        type={Type.build({
          type: 'number',
          unit: meters,
        })}
        value={123}
      />
    );

    expect(container).toMatchSnapshot();
  });

  it('renders strings', () => {
    const { container } = render(
      <ResultContent type={Type.String} value={'hello world'} />
    );
    expect(container).toMatchSnapshot();
  });

  it('renders columns', () => {
    const { container } = render(
      <ResultContent
        type={Type.buildColumn(Type.Number, 3)}
        value={[1, 2, 3]}
      />
    );
    expect(container).toMatchSnapshot();
  });

  it('renders tables', () => {
    const { container } = render(
      <ResultContent
        type={Type.buildTuple(
          [Type.buildColumn(Type.String, 3), Type.buildColumn(Type.Number, 3)],
          ['Name', 'Bananas']
        )}
        value={[
          ['Sam', 'Fred', 'Sue'],
          [1.23, 100, 50],
        ]}
      />
    );
    expect(container).toMatchSnapshot();
  });
});

describe('ResultNumber', () => {
  it.each([
    [100, '100'],
    [1000, '1,000'],
    [10000, '10,000'],
    [100000, '100,000'],
    [1000000, '1,000,000'],
    [1000.1234, '1,000.1234'],
    [1e69, '1e+69'],
  ])('Can render %s', (num, expected) => {
    const { container } = render(<ResultNumber value={num} />);
    expect(container.textContent).toEqual(expected);
  });
});
