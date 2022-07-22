import React from 'react';
import { css } from '@emotion/react';
import { useEditorBubblesContext } from '@decipad/react-contexts';
import { Close } from '../../icons';
import { cssVar, p12Medium } from '../../primitives';
import { CodeResult } from '../CodeResult/CodeResult';

export const BubbleEditor: React.FC<{
  onClose(): void;
  onChange(value: string): void;
  defaultValue: string;
}> = (props) => {
  const bubbles = useEditorBubblesContext();

  if (!bubbles.editing) return null;

  const { codeResult } = bubbles;
  const { name, expression } = splitFormula(bubbles.editing.initialValue);

  return (
    <div css={bubbleEditorContainer}>
      <div css={bubbleEditorStyles}>
        <textarea
          css={bubbleTextField}
          defaultValue={expression}
          onKeyUp={(ev) =>
            props.onChange(`${name} = ${ev.currentTarget.value}`)
          }
          rows={1}
        />

        <div css={bubbleFooterRow}>
          <div css={bubbleName}>
            <div css={bubbleInputLabel}>Name</div>
            <input css={bubbleNameInput} defaultValue={name} />
          </div>
          <div css={bubbleResult}>
            <div css={bubbleInputLabel}>Result</div>
            <div css={bubbleResultArea}>
              {codeResult && <CodeResult variant="inline" {...codeResult} />}
            </div>
          </div>
        </div>

        <div css={temporaryCloseBtn} onClick={props.onClose}>
          <Close />
        </div>
      </div>
    </div>
  );
};

// TODO: better way
const splitFormula = (formula: string) => {
  const [rawName, ...rest] = formula.split('=');
  let expression = rest.join('=').trim();
  let name = rawName.trim();

  if (!expression) {
    expression = name;
    name = 'random';
  }

  return { name, expression };
};

const borderStyle = `1px solid ${cssVar('strongHighlightColor')}`;

const temporaryCloseBtn = css({
  height: '24px',
  width: '24px',
  right: '4px',
  top: '-24px',
  position: 'absolute',
  cursor: 'pointer',
});

const bubbleTextField = css({
  width: '100%',
  borderBottom: borderStyle,
  padding: '16px 24px',
  background: 'transparent',
});

const bubbleEditorContainer = css({
  // backgroundColor: 'rgba(255, 0,0,0.05)',
  position: 'fixed',
  bottom: 0,
  left: 0,

  display: 'flex',
  width: '100vw',
  justifyContent: 'center',
});

const bubbleEditorStyles = css({
  position: 'relative',
  width: '700px',
  // height: '120px',

  border: borderStyle,
  borderRadius: '8px 8px 0 0',
  background: cssVar('backgroundColor'),
});

const bubbleFooterRow = css({
  padding: '12px 24px 21px',
  columnGap: '16px',

  display: 'flex',
  flexDirection: 'row',
});

const bubbleInputLabel = css({
  ...p12Medium,
});

const bubbleName = css({
  flex: 1,
});

const bubbleNameInput = css({
  height: '42px',
  width: '100%',
  borderRadius: '5px',
  background: '#F3FEE1',

  paddingLeft: '12px',
  paddingRight: '12px',
});

const bubbleResult = css({
  minWidth: '104px',
});

const bubbleResultArea = css({
  height: '42px',
  width: '100%',
  borderRadius: '5px',
  background: '#E5E9F0',

  paddingLeft: '12px',
  paddingRight: '12px',

  display: 'flex',
  alignItems: 'center',
});
