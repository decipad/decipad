import { css } from '@emotion/react';
import { FC } from 'react';
import { Table as TableIcon } from '../../icons';
import { blockAlignment } from '../../styles';
import { PlateComponentAttributes } from '@decipad/editor-types';

const tableTitleWrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  padding: `${blockAlignment.editorTable.paddingTop} 0`,
});

const tableIconSizeStyles = css({
  display: 'grid',
  width: '16px',
  height: '16px',
});

interface EditableTableCaptionProps {
  attributes?: PlateComponentAttributes;
}

export const EditableTableCaption: FC<EditableTableCaptionProps> = ({
  attributes,
  children,
}) => {
  return (
    <caption {...attributes} contentEditable={false}>
      <div css={tableTitleWrapper}>
        <div contentEditable={false} css={tableIconSizeStyles}>
          <TableIcon />
        </div>
        {children}
      </div>
    </caption>
  );
};
