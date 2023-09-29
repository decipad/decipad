import { EditorBlock, EditorTitle } from '@decipad/ui';
import { FC } from 'react';
import { BaseEditor, Descendant } from 'slate';
import { Editable, ReactEditor, Slate } from 'slate-react';

interface TitleEditorProps {
  tab: string | undefined;
  editor: BaseEditor & ReactEditor;
  initialValue: Descendant[];
  readOnly: boolean;
}

export const TitleEditor: FC<TitleEditorProps> = ({
  tab,
  editor,
  initialValue,
  readOnly,
}) => {
  return (
    <Slate key={tab} editor={editor} initialValue={initialValue}>
      <Editable
        readOnly={readOnly}
        renderElement={(props) => {
          if (!('type' in props.element))
            throw new Error('type should be present');
          if (props.element.type) {
            return (
              <EditorBlock
                {...props.attributes}
                blockKind="title"
                data-testId="notebook-title"
              >
                <EditorTitle>{props.children}</EditorTitle>
              </EditorBlock>
            );
          }
          throw new Error('Title editor should contian nothing else');
        }}
      />
    </Slate>
  );
};
