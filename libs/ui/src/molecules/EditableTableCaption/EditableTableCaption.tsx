import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { noop } from '@decipad/utils';
import { CellInput } from '../../atoms/CellInput/CellInput';
import { identifierNamePattern } from '../../utils/language';
import { blockAlignment } from '../../styles';
import { IconPopover } from '../IconPopover/IconPopover';

const tableTitleWrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  padding: `${blockAlignment.editorTable.paddingTop} 0 12px 0`,
});

type CellInputProps = Pick<
  ComponentProps<typeof CellInput>,
  'onChange' | 'readOnly' | 'value'
>;

type EditableTableIconProps = Partial<
  Pick<
    ComponentProps<typeof IconPopover>,
    | 'initialIcon'
    | 'onChangeColor'
    | 'onChangeIcon'
    | 'trigger'
    | 'initialColor'
  >
>;

// todo: wtf
type Merge<T, U> = Omit<T, keyof U> & U;

type EditableTableCaptionProps = Merge<EditableTableIconProps, CellInputProps>;

export const EditableTableCaption = ({
  onChange,
  readOnly,
  value,
  initialColor = 'Catskill',
  initialIcon = 'Refresh',
  onChangeColor = noop,
  onChangeIcon = noop,
  trigger = null,
}: EditableTableCaptionProps): ReturnType<FC> => {
  return (
    <caption>
      <div css={tableTitleWrapper}>
        <IconPopover
          initialColor={initialColor}
          onChangeIcon={onChangeIcon}
          initialIcon={initialIcon}
          trigger={trigger}
          onChangeColor={onChangeColor}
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
