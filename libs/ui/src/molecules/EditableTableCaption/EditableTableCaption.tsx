import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { CellInput } from '../../atoms/CellInput/CellInput';
import { identifierNamePattern } from '../../utils/language';
import { blockAlignment } from '../../styles';
import { IconPopover } from '../IconPopover/IconPopover';
import { baseSwatches } from '../../primitives';

const tableTitleWrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  padding: `${blockAlignment.editorTable.paddingTop} 0 12px 0`,
});

type EditableTableCellInputCaptionProps = Pick<
  ComponentProps<typeof CellInput>,
  'onChange' | 'readOnly' | 'value'
>;

type EditableTableIconProps = Pick<
  ComponentProps<typeof IconPopover>,
  'iconColor' | 'setIcon' | 'setIconColor' | 'trigger' | 'icon'
>;

// todo: wtf
type Merge<T, U> = Omit<T, keyof U> & U;

type EditableTableCaptionProps = Merge<
  EditableTableIconProps,
  EditableTableCellInputCaptionProps
>;

export const EditableTableCaption = ({
  onChange,
  readOnly,
  iconColor = baseSwatches.Catskill,
  setIconColor = noop,
  setIcon = noop,
  trigger = null,
  value,
}: EditableTableCaptionProps): ReturnType<FC> => {
  return (
    <caption>
      <div css={tableTitleWrapper}>
        <IconPopover
          iconColor={iconColor}
          setIcon={setIcon}
          icon={'Refresh'}
          trigger={trigger}
          setIconColor={setIconColor}
        />
        <CellInput
          onChange={onChange}
          placeholder="TableName"
          readOnly={readOnly}
          transform={(newValue) =>
            newValue.match(identifierNamePattern)?.join('') ?? ''
          }
          variant="heading"
          value={value}
        />
      </div>
    </caption>
  );
};
