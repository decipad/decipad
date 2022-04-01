import { ELEMENT_H1, PlateComponent } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import styled from '@emotion/styled';
import { useEditorState } from '@udecode/plate';
import { useEffect, useState } from 'react';
import { Editor, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';

// TODO Title should probably not be a part of the editor in the first place

const H1 = styled('div')({
  order: 2,
  width: 'min(100%, 580px)',
  margin: 'auto',
});

export const Title: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_H1) {
    throw new Error('Title is not a leaf');
  }

  const editor = useEditorState();
  const [shouldAutofocus, setShouldAutofocus] = useState(true);

  useEffect(() => {
    if (shouldAutofocus) {
      Transforms.select(editor, {
        path: ReactEditor.findPath(editor, element.children[0]),
        offset: 0,
      });
      ReactEditor.focus(editor);
      setShouldAutofocus(false);
    }
  }, [editor, element, shouldAutofocus]);

  return (
    <H1 {...attributes}>
      <atoms.Display
        Heading="h1"
        placeholder={
          Editor.isEmpty(editor, element) ? 'My notebook title' : undefined
        }
      >
        {children}
      </atoms.Display>
      <div contentEditable={false} css={{ paddingBottom: '16px' }}>
        <atoms.Divider />
      </div>
    </H1>
  );
};
