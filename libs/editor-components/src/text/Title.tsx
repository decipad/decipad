import {
  ELEMENT_H1,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { EditorBlock, EditorTitle } from '@decipad/ui';
import { isElementEmpty } from '@udecode/plate';
import { mobileQuery, smallScreenQuery } from '@decipad/ui/src/primitives';
import { css } from '@emotion/react';

// TODO Title should probably not be a part of the editor in the first place

export const Title: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_H1);

  const editor = useTEditorRef();
  const readOnly = useIsEditorReadOnly();
  const embed = true;

  return (
    <EditorBlock
      blockKind="title"
      data-testid="notebook-title"
      {...attributes}
      contentEditable={readOnly ? false : undefined}
    >
      {!embed && (
        <EditorTitle
          Heading="h1"
          placeholder={
            isElementEmpty(editor, element) && !readOnly
              ? 'My notebook'
              : undefined
          }
        >
          {children}
        </EditorTitle>
      )}
      {embed && (
        <div
          css={css({
            position: 'fixed',
            display: 'flex',
            top: '0',
            width: '100%',
            height: '38px',
            backgroundColor: '#f5f5f5',
            textAlign: 'left',
            borderBottom: '1px solid #eee',
            padding: '5px 20px',
            color: '#333',
            fontSize: '10pt',
            lineHeight: '30px',
            zIndex: 999,
            gap: '6px',
            alignItems: 'center',
            marginLeft: '-112px',
            [mobileQuery]: {
              marginLeft: '-24px',
            },
            justifyContent: 'space-between',
          })}
        >
          <span
            style={{
              fontWeight: 'bold',
            }}
          >
            {children}
          </span>
          <span
            style={{
              backgroundColor: 'rgb(193, 250, 107)',
              color: 'black',
              padding: '0px 10px',
              borderRadius: '24px',
              transition: '0.3s',
              cursor: 'pointer',
              fontWeight: '500',
              font: '6pt',
              lineHeight: '25px',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1)';
            }}
          >
            Open Notebook
          </span>
        </div>
      )}
    </EditorBlock>
  );
};
