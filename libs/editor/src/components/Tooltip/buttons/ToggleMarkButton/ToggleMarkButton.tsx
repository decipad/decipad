import {
  getPreventDefaultHandler,
  isMarkActive,
  toggleMark,
} from '@udecode/plate';
import { FC } from 'react';
import { MyMark, useTEditorRef } from '@decipad/editor-types';
import { FloatingButton } from '@decipad/ui/src/atoms/FloatingButton/FloatingButton';
import { dividerStyle } from '../../styles/divider';

interface ToggleMarkButtonProps {
  type: MyMark;
  icon: ReturnType<FC>;
  divider?: boolean;
}

export const ToggleMarkButton = ({
  type,
  icon,
  divider,
}: ToggleMarkButtonProps): ReturnType<FC> => {
  const editor = useTEditorRef();

  const isActive = !!editor?.selection && isMarkActive(editor, type);

  return (
    <>
      {divider && <div css={dividerStyle} />}
      <FloatingButton
        className="toggle"
        isActive={isActive}
        onMouseDown={
          editor
            ? getPreventDefaultHandler(toggleMark, editor, { key: type })
            : undefined
        }
      >
        {icon}
      </FloatingButton>
    </>
  );
};
