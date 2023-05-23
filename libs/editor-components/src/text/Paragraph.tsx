import {
  COLUMN_KINDS,
  MyEditor,
  MyElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { getRangeSafe, isDragAndDropHorizontal } from '@decipad/editor-utils';
import {
  Button,
  ErrorMessage,
  InputField,
  Spinner,
  grey100,
  grey200,
  grey500,
  p13Medium,
  p16Regular,
} from '@decipad/ui';
import { useNodePath, useNodeText } from '@decipad/editor-hooks';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { ParagraphPlaceholder, Paragraph as UIParagraph } from '@decipad/ui';
import {
  insertText,
  isElementEmpty,
  isSelectionExpanded,
  findNodePath,
} from '@udecode/plate';
import { Range } from 'slate';
import { useState } from 'react';
import { ReactEditor } from 'slate-react';
import { useEditorChange } from '@decipad/editor-hooks';
import { css } from '@emotion/react';
import { DraggableBlock } from '../block-management';
import { useDragAndDropGetAxis, useDragAndDropOnDrop } from '../hooks';
import { useTurnIntoProps } from '../utils';
import { Close, Sparkles } from 'libs/ui/src/icons';

const isSelected = (editor: MyEditor, element: MyElement) => {
  if (!editor.selection) {
    return false;
  }
  const path = ReactEditor.findPath(editor as ReactEditor, element);
  if (!path) {
    return false;
  }
  const range = getRangeSafe(editor, path);
  return !!(range && Range.intersection(range, editor.selection));
};

type Result = { completion: string };
type RemoteData<T> =
  | {
      status: 'not asked';
    }
  | {
      status: 'loading';
    }
  | {
      status: 'success';
      result: T;
    }
  | {
      status: 'error';
      error: string;
    };

const logoLhsOffset = 26;

const Suggestion = ({
  suggestion,
  updateParagraph,
  regenerate,
}: {
  suggestion: string;
  updateParagraph: (s: string) => void;
  regenerate: () => void;
}) => {
  return (
    <div contentEditable={false} css={css({ marginLeft: logoLhsOffset })}>
      <div
        css={css({
          ...p16Regular,
          background: grey100.rgb,
          borderRadius: 5,
          marginBottom: 8,
          padding: 8,
        })}
      >
        {suggestion}
      </div>
      <div
        css={css({
          display: 'flex',
          gridGap: 8,
          button: {
            flex: 'none',
            background: grey100.rgb,
          },
        })}
      >
        <Button
          onClick={() => {
            updateParagraph(suggestion);
          }}
          size="extraExtraSlim"
        >
          Use this
        </Button>
        <Button size="extraExtraSlim" onClick={regenerate}>
          Regenerate
        </Button>
      </div>
    </div>
  );
};

const ParagraphAI = ({
  paragraph,
  updateParagraph,
  toggle,
}: {
  paragraph: string;
  updateParagraph: (s: string) => void;
  toggle: () => void;
}) => {
  const [prompt, setPrompt] = useState('');
  const [rd, setRd] = useState<RemoteData<Result>>({ status: 'not asked' });

  const handleSubmit = () => {
    setRd({ status: 'loading' });
    const body = JSON.stringify({ prompt, paragraph });
    console.log(body);
    // Send id and prompt off to some endpoint
    fetch(`/api/ai/rewrite-paragraph/`, {
      body,
      method: 'POST',
    })
      .then(async (res) => {
        const result: Result = await res.json();
        if (typeof result.completion !== 'string') {
          throw new Error('Unexpected response type.');
        }
        setRd({ status: 'success', result });
      })
      .catch((error) => {
        console.error(error);
        setRd({ status: 'error', error });
      });
  };

  const container = css({
    border: `solid 1px ${grey200.rgb}`,
    padding: 16,
    borderRadius: 10,
    boxShadow: `0px 2px 24px -4px rgba(36, 36, 41, 0.06)`,
    marginBottom: 16,
  });

  return (
    <div css={container}>
      <button
        onClick={toggle}
        css={css({
          width: 16,
          float: 'right',
          marginTop: -6,
        })}
      >
        <Close />
      </button>
      <div
        css={css({
          ...p13Medium,
          display: 'flex',
          gridGap: 6,
          alignItems: 'flex-end',
        })}
      >
        <div
          css={css({
            width: 20,
            height: 20,
            background: grey200.rgb,
            display: 'flex',
            justifyContent: 'center',
            borderRadius: 4,
            svg: {
              width: 16,
              fill: grey500.rgb,
              stroke: grey500.rgb,
            },
          })}
        >
          <Sparkles />
        </div>
        Rewrite paragraph with AI
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        css={css({ marginBottom: 16, marginLeft: logoLhsOffset })}
        contentEditable={false}
      >
        <fieldset disabled={rd.status === 'loading'}>
          <InputField
            type="text"
            placeholder="to be shorter"
            value={prompt}
            onChange={(s) => setPrompt(s)}
            autoFocus
          />
        </fieldset>
      </form>
      {rd.status === 'loading' ? (
        <div css={css({ marginLeft: logoLhsOffset })}>
          <Spinner />
        </div>
      ) : null}
      {rd.status === 'success' ? (
        <Suggestion
          suggestion={rd.result.completion.trim()}
          updateParagraph={updateParagraph}
          regenerate={handleSubmit}
        />
      ) : null}
      {rd.status === 'error' ? <ErrorMessage error={rd.error} /> : null}
    </div>
  );
};

export const Paragraph: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (!element) {
    throw new Error('Paragraph is not a leaf');
  }
  const paragraph = useNodeText(element);

  const readOnly = useIsEditorReadOnly();

  // Performance improvement as opposed to use something like `useTEditorState()`.
  // We couldn't use `useTEditorRef()` because we need the paragraph to re-render
  // when the amount of editor children change.
  const showPlaceHolder = useEditorChange(
    (editor) =>
      (editor.children.length === 2 && isElementEmpty(editor, element)) ||
      (isElementEmpty(editor, element) &&
        isSelected(editor, element) &&
        !isSelectionExpanded(editor)),
    {
      debounceTimeMs: 0,
    }
  );

  const placeholder =
    readOnly || !showPlaceHolder ? undefined : <ParagraphPlaceholder />;

  const turnIntoProps = useTurnIntoProps(element);
  const editor = useTEditorRef();
  const path = useNodePath(element);
  const isHorizontal = isDragAndDropHorizontal(false, editor, path);
  const getAxis = useDragAndDropGetAxis({ isHorizontal });
  const onDrop = useDragAndDropOnDrop({ editor, element, path, isHorizontal });
  const [showAiPanel, setShowAiPanel] = useState(false);
  const toggleAiPanel = () => {
    setShowAiPanel((t) => !t);
  };

  return (
    <DraggableBlock
      blockKind="paragraph"
      element={element}
      accept={isHorizontal ? COLUMN_KINDS : undefined}
      getAxis={getAxis}
      onDrop={onDrop}
      aiPanel={{
        text: 'Rewrite with AI',
        visible: showAiPanel,
        toggle: toggleAiPanel,
      }}
      toggleAiPanel={toggleAiPanel}
      {...turnIntoProps}
      {...attributes}
    >
      {showAiPanel && (
        <ParagraphAI
          paragraph={paragraph || ''}
          toggle={toggleAiPanel}
          updateParagraph={(s) => {
            insertText(editor, s, { at: findNodePath(editor, element) });
            toggleAiPanel();
          }}
        />
      )}
      <UIParagraph placeholder={placeholder}>{children}</UIParagraph>
    </DraggableBlock>
  );
};
