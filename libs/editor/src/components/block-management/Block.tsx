import { atoms } from '@decipad/ui';
import { useEditorState } from '@udecode/plate';
import { ComponentProps } from 'react';
import { ReactEditor } from 'slate-react';
import { Element } from '../../elements';
import { hasLayoutParent } from '../../utils/layout';

type BlockProps = {
  readonly element: Element;
} & Pick<ComponentProps<typeof atoms.Block>, 'blockKind'>;

export const Block: React.FC<BlockProps> = ({
  blockKind,
  children,
  element,
}) => {
  const editor = useEditorState();

  const isInsideLayoutElement = hasLayoutParent(
    editor,
    ReactEditor.findPath(editor, element)
  );

  return (
    <atoms.Block blockKind={blockKind} isLayoutChild={isInsideLayoutElement}>
      {children}
    </atoms.Block>
  );
};
