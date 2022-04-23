import { render } from '@testing-library/react';
import { TableHeader } from './TableHeader';
import {
  getTypeIcon,
  getDateType,
  getNumberType,
  getStringType,
} from '../../utils';

it('renders the children', () => {
  const { getByText } = render(
    <table>
      <thead>
        <tr>
          <th>
            <TableHeader>Th Element</TableHeader>
          </th>
        </tr>
      </thead>
    </table>
  );

  expect(getByText('Th Element')).toBeVisible();
});

describe('icon prop', () => {
  it('renders icon', () => {
    const { getByText } = render(
      <table>
        <thead>
          <tr>
            <th>
              <TableHeader icon={<span>icon</span>}>Th Element</TableHeader>
            </th>
          </tr>
        </thead>
      </table>
    );

    expect(getByText('icon')).toBeVisible();
  });
});

describe('type prop', () => {
  it.each([
    ['date day', getDateType('day'), getTypeIcon(getDateType('day'))],
    ['date month', getDateType('month'), getTypeIcon(getDateType('month'))],
    ['date year', getDateType('year'), getTypeIcon(getDateType('year'))],
    ['date time', getDateType('minute'), getTypeIcon(getDateType('minute'))],
    ['number', getNumberType(), getTypeIcon(getNumberType())],
    ['string', getStringType(), getTypeIcon(getStringType())],
  ])('renders icon for type %s', (_, type, Icon) => {
    const { getByTitle } = render(
      <table>
        <thead>
          <tr>
            <th>
              <TableHeader type={type}>Th Element</TableHeader>
            </th>
          </tr>
        </thead>
      </table>
    );

    expect(getByTitle(new RegExp(Icon.name))).toBeInTheDocument();
  });
});
