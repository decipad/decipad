import {
  MyElement,
  PlateComponent,
  RichText,
  useTEditorRef,
} from '@decipad/editor-types';
import { getAboveNodeSafe, magicNumberId } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import {
  useComputer,
  useEditorSelector,
  useIsEditorReadOnly,
  useResult,
  useShadowCodeLine,
} from '@decipad/react-contexts';
import { useWindowListener } from '@decipad/react-utils';
import {
  CodeLineFloat,
  cssVar,
  MagicNumber as UIMagicNumber,
  ParagraphFormulaEditor,
  VoidBlock,
} from '@decipad/ui';
import { getDefined } from '@decipad/utils';
import { css } from '@emotion/react';
import { findNodePath, getNodeString, insertText } from '@udecode/plate';
import { Ellipsis } from 'libs/ui/src/icons';
import { codeBlock } from 'libs/ui/src/styles';
import { useCallback, useState } from 'react';
import { Element } from 'slate';
import { ReactEditor } from 'slate-react';

export const MagicNumber: PlateComponent = ({
  attributes,
  element,
  text: _text,
  children,
}) => {
  const computer = useComputer();
  const readOnly = useIsEditorReadOnly();
  const text = getDefined(_text);
  const exp = getNodeString(text);

  const blockId = useMagicNumberId(text);
  const result = useResult(blockId)?.result;
  const shadow = useShadowCodeLine(blockId);

  const editor = useTEditorRef();

  const [inlineExpEditorVisible, setInlineExpEditorVisible] = useState(false);
  const [magicNumberInput, setMagicNumberInput] = useState(exp);

  const [unnamedName, setUnnamedName] = useState('Label this input');

  const loadingState =
    result?.type?.kind === 'type-error' ||
    (result?.type?.kind === 'number' && result?.type?.unit?.[0].unit === exp);

  const { editSource } = shadow;

  useWindowListener(
    'keydown',
    (event) => {
      if (inlineExpEditorVisible) {
        event.stopPropagation();
        event.preventDefault();
        setInlineExpEditorVisible(false);
      }
    },
    true
  );

  const onClick = useCallback(() => {
    const defBlockId = computer.getVarBlockId$.get(exp);

    // if there's no block it's an inline expression
    if (typeof defBlockId !== 'string') {
      setInlineExpEditorVisible(true);
      return;
    }

    if (isFlagEnabled('SHADOW_CODE_LINES')) {
      editSource(defBlockId, text);
    } else {
      const el = document.getElementById(defBlockId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus();
    }
  }, [computer, exp, text, editSource]);

  return (
    <span {...attributes}>
      <span ref={shadow.numberRef}>
        <UIMagicNumber
          tempId={blockId}
          loadingState={loadingState}
          result={result}
          expression={exp}
          onClick={onClick}
          readOnly={readOnly}
          element={element}
        />
        {shadow.portal}
      </span>
      {inlineExpEditorVisible && (
        <span
          css={{
            position: 'absolute',
          }}
        >
          <VoidBlock dontPreventDefault>
            <CodeLineFloat offsetTop={25} variant>
              <ParagraphFormulaEditor
                formula={
                  <input
                    css={{
                      width: '100%',
                      backgroundColor: 'inherit',
                    }}
                    value={magicNumberInput}
                    autoFocus
                    onChange={(ev) => {
                      const newValue = ev.target.value;
                      if (newValue) {
                        setMagicNumberInput(newValue);
                        if (_text) {
                          const getPath = ReactEditor.findPath(
                            editor as ReactEditor,
                            _text
                          );
                          if (getPath) {
                            insertText(editor, newValue, { at: getPath });
                          }
                        } else {
                          console.error('could not write');
                        }
                      }
                    }}
                    onBlur={(evt) => {
                      const domNodeRole =
                        evt.relatedTarget?.getAttribute('data-testid') || '';
                      if (!domNodeRole.includes('unnamed-label'))
                        setInlineExpEditorVisible(false);
                    }}
                  />
                }
                varName={
                  <div
                    css={[
                      { backgroundColor: cssVar('liveDataIconBgColor') },
                      codeBlock.pAdvCalcStyles,
                    ]}
                  >
                    <span css={codeBlock.pIconStyles}>
                      <Ellipsis />
                    </span>
                    <input
                      data-testid="unnamed-label"
                      css={{
                        width: '100%',
                        backgroundColor: 'inherit',
                      }}
                      value={unnamedName}
                      onChange={(ev) => {
                        const newValue = ev.target.value;
                        if (newValue) {
                          setUnnamedName(newValue);
                        }
                      }}
                    />
                  </div>
                }
              />
            </CodeLineFloat>
          </VoidBlock>
        </span>
      )}
      <span contentEditable={false} css={css({ display: 'none' })}>
        {children}
      </span>
    </span>
  );
};

/** Get the ID of the magic number, comprised of paragraph and index */
function useMagicNumberId(text: RichText) {
  return useEditorSelector((editor) => {
    const path = findNodePath(editor, text);
    if (!path) return '';

    const entry = getAboveNodeSafe(editor, {
      at: path,
      match: (node) => Element.isElement(node),
    });

    if (!entry) return '';

    return magicNumberId(entry[0] as MyElement, path[path.length - 1]);
  });
}
