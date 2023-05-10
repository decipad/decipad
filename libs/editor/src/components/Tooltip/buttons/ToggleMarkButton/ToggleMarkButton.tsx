import { isMarkActive, toggleMark } from '@udecode/plate';
import { FC, useCallback, useState } from 'react';
import { MyMark, useTEditorRef } from '@decipad/editor-types';
import { FloatingButton } from '@decipad/ui';
import { useEditorChange } from '@decipad/react-contexts';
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

  const [active, setActive] = useState(
    !!editor?.selection && isMarkActive(editor, type)
  );

  useEditorChange(
    setActive,
    useCallback(
      () => !!editor?.selection && isMarkActive(editor, type),
      [editor, type]
    )
  );

  return (
    <>
      {divider && <div css={dividerStyle} />}
      <FloatingButton
        className="toggle"
        isActive={active}
        onMouseDown={(e) => {
          if (editor) {
            setActive(!active);
            e.preventDefault();
            e.stopPropagation();
            toggleMark(editor, { key: type });
          }
        }}
      >
        {icon}
      </FloatingButton>
    </>
  );
};
