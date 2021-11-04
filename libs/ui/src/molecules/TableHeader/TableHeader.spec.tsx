import { render } from '@testing-library/react';
import { ComponentProps } from 'react';
import { TableHeader, typeIcons } from './TableHeader';
import { noop } from '../../utils';

const props: ComponentProps<typeof TableHeader> = {
  children: 'Text',
  type: 'string',
  onChangeColumnType: noop,
  onRemoveColumn: noop,
};

it('renders the children', () => {
  const { getByText } = render(
    <table>
      <thead>
        <tr>
          <TableHeader {...props}>Th Element</TableHeader>
        </tr>
      </thead>
    </table>
  );

  expect(getByText('Th Element')).toBeVisible();
});

it('renders the trigger for the dropdown menu', () => {
  const { getByTitle } = render(
    <table>
      <thead>
        <tr>
          <TableHeader {...props}>Th Element</TableHeader>
        </tr>
      </thead>
    </table>
  );

  expect(getByTitle(/caret down/i)).toBeInTheDocument();
});

describe('type prop', () => {
  it.each(Object.entries(typeIcons))(
    'renders icon for type %s',
    (type, Icon) => {
      const { getByTitle } = render(
        <table>
          <thead>
            <tr>
              <TableHeader {...props} type={type as keyof typeof typeIcons}>
                Th Element
              </TableHeader>
            </tr>
          </thead>
        </table>
      );

      expect(getByTitle(new RegExp(Icon.name))).toBeInTheDocument();
    }
  );
});
