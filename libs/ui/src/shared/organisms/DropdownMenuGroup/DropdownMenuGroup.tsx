/* eslint decipad/css-prop-named-variable: 0 */
import { FC } from 'react';
import { EditItemsOptions, SelectItem, SelectItems } from '../../molecules';
import { cssVar, p14Medium } from '../../../primitives';

type DropdownMenuGroupProps = EditItemsOptions & {
  readonly items: Array<SelectItems>;
  readonly title?: string;
  readonly isEditingAllowed?: boolean;
  readonly focusedId?: string;
};

export const DropdownMenuGroup: FC<DropdownMenuGroupProps> = ({
  items,
  title,
  isEditingAllowed = false,
  focusedId,
  ...itemProps
}) => {
  return (
    <div css={{ padding: '4px 4px' }}>
      {title && (
        <p
          css={[
            p14Medium,
            {
              color: cssVar('textSubdued'),
            },
          ]}
        >
          {title}
        </p>
      )}
      {items.map((item, i) => (
        <SelectItem
          key={`${item.item}-${i}`}
          item={item}
          isEditAllowed={isEditingAllowed}
          focused={item.id === focusedId}
          {...itemProps}
        />
      ))}
    </div>
  );
};
