/* eslint decipad/css-prop-named-variable: 0 */
import { BlocksInUseInformation } from '@decipad/computer';
import { noop, once } from '@decipad/utils';
import { css } from '@emotion/react';
import {
  ChatCompletionRequestMessageFunctionCall,
  CreateChatCompletionResponse,
} from 'openai';
import { FC, HTMLProps, ReactNode, useCallback, useState } from 'react';
import { Badge, MenuItem, Tooltip } from '../../atoms';
import {
  Delete,
  DragHandle,
  Duplicate,
  Hide,
  Link,
  Plus,
  Show,
  Sparkles,
} from '../../icons';
import { DeleteWithDepsMenuItem, MenuList } from '../../molecules';
import { cssVar, p12Medium, p12Regular, setCssVar } from '../../primitives';
import { editorLayout } from '../../styles';
import { hideOnPrint } from '../../styles/editor-layout';
import { useEventNoEffect } from '../../utils/useEventNoEffect';
import { useEditorState } from '@udecode/plate';
import { MyValue } from '@decipad/editor-types';
import { valuesToMarkup } from '@decipad/editor-utils';

const gridStyles = once(() =>
  css({
    display: 'grid',
    gridTemplate: `
      ".                          plus handle                             " ${editorLayout.gutterHandleHeight()}
      "menu                       .    .                                  " auto
      /minmax(max-content, 144px) ${editorLayout.gutterHandleWidth()}
    `,
    justifyContent: 'end',
  })
);

const handleButtonStyle = css({
  borderRadius: '6px',

  ':hover': {
    background: cssVar('highlightColor'),
  },
});

const eyeLabelStyles = css(handleButtonStyle, {
  height: '20px',
  width: '20px',
  padding: '2px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  '> svg': {
    height: '100%',
  },
});

const handleStyle = css(handleButtonStyle, {
  gridArea: 'handle',
  cursor: 'grab',
  height: '20px',
  width: '20px',
  marginLeft: '2px',
});

const plusStyle = css(handleButtonStyle, {
  gridArea: 'plus',
  cursor: 'pointer',

  height: '20px',
  width: '20px',
});

interface BlockDragHandleProps {
  readonly children?: ReactNode;
  readonly menuOpen?: boolean;
  readonly dependenciesForBlock?: BlocksInUseInformation[];
  readonly onMouseDown?: HTMLProps<HTMLDivElement>['onMouseDown'];
  readonly onChangeMenuOpen?: (newMenuOpen: boolean) => void;
  readonly isHidden?: boolean;
  readonly showEyeLabel?: boolean;
  readonly showAddBlock?: boolean;
  readonly onPlus?: () => void;
  readonly onDelete?: (() => void) | 'none';
  readonly onDuplicate?: () => void;
  readonly onShowHide?: (action: 'show' | 'hide') => void;
  readonly onCopyHref?: () => void;
  readonly aiPanel?: {
    text: string;
    visible: boolean;
    toggle: () => void;
  };
}

const aiAssitanceCss = css({
  ...setCssVar('currentTextColor', cssVar('aiTextColor')), // set stroke color
  color: cssVar('aiTextColor'),
  svg: {
    fill: cssVar('aiTextColor'),
  },
});

const aiAssitanceCssNew = css({
  background: cssVar('aiBubbleBackgroundColor'),
  color: cssVar('aiTextColor'),
  marginLeft: 8,
});

export const BlockDragHandle = ({
  children,
  menuOpen = false,
  isHidden = false,
  onShowHide = noop,
  showEyeLabel = false,
  onMouseDown,
  showAddBlock = true,
  onChangeMenuOpen = noop,
  onPlus = noop,
  onDelete = noop,
  onDuplicate = noop,
  onCopyHref,
  dependenciesForBlock,
  aiPanel,
}: BlockDragHandleProps): ReturnType<FC> => {
  const [isHovered, setIsHovered] = useState(false);

  const showAction = useCallback(() => onShowHide('show'), [onShowHide]);
  const hideAction = useCallback(() => onShowHide('hide'), [onShowHide]);
  const setHovered = useCallback(() => setIsHovered(true), [setIsHovered]);
  const setNotHovered = useCallback(() => setIsHovered(false), [setIsHovered]);

  const onClick = useCallback(() => {
    onDelete !== 'none' && onChangeMenuOpen(!menuOpen);
  }, [menuOpen, onChangeMenuOpen, onDelete]);

  const isThisBlockUsedInCalculations =
    Array.isArray(dependenciesForBlock) && dependenciesForBlock.length !== 0;

  const showHidden = showEyeLabel && !isHovered;
  const menuButton = (
    <div
      data-testid="drag-handle"
      onMouseEnter={setHovered}
      onMouseLeave={setNotHovered}
      onClick={onClick}
      css={[handleStyle, !showHidden && css({ padding: '5px' })]}
    >
      {showHidden ? <EyeLabel /> : <DragHandle />}
    </div>
  );

  const showHideButton = isHidden ? (
    <MenuItem icon={<Show />} onSelect={showAction}>
      Show to reader
    </MenuItem>
  ) : (
    <MenuItem icon={<Hide />} onSelect={hideAction}>
      Hide from reader
    </MenuItem>
  );

  const plusButton = (
    <button onClick={useEventNoEffect(onPlus)} css={plusStyle}>
      <Plus />
    </button>
  );

  const aiButton = aiPanel ? (
    <MenuItem
      icon={<Sparkles />}
      onSelect={aiPanel.toggle}
      css={aiAssitanceCss}
    >
      AI assistance<Badge styles={aiAssitanceCssNew}>New</Badge>
    </MenuItem>
  ) : null;

  const state = useEditorState<MyValue>();

  const handleFunctionCall = (
    doc: string,
    call: ChatCompletionRequestMessageFunctionCall
  ) => {
    console.log(doc, call.name, JSON.parse(call.arguments as string));
    switch (call.name) {
      case 'insert_content_after_line': {
        if (!call.arguments) throw new Error("Didn't receive arguments");

        const args: { text: string; line: number } = JSON.parse(call.arguments);
        if (typeof args.text !== 'string' || typeof args.line !== 'number')
          throw new Error('Arguments have wrong type');

        return doc
          .split('\n')
          .splice(args.line + 1, 0, args.text)
          .join('\n');
      }
      case 'replace_lines': {
      }
      case 'delete_lines': {
      }
      case undefined: {
        throw new Error('Function name not defined');
      }
      default: {
        throw new Error('Unknown function call');
      }
    }
  };

  const onTurboAI = async () => {
    const document = valuesToMarkup(state.children);
    const prompt = window.prompt('What do you want?');
    try {
      const res = await fetch('/api/ai/complete-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ document, prompt }),
      });
      const completionResponse =
        (await res.json()) as CreateChatCompletionResponse;

      const { message } = completionResponse.choices[0];
      if (!message) {
        throw new Error('No message in response.');
      }

      if (message.function_call) {
        const result = handleFunctionCall(document, message.function_call);
        console.log('result', result);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const turboAiButton = (
    <MenuItem icon={<Sparkles />} onSelect={onTurboAI} css={aiAssitanceCss}>
      Turbo AI<Badge styles={aiAssitanceCssNew}>New</Badge>
    </MenuItem>
  );

  return (
    <div css={[gridStyles(), hideOnPrint]} onMouseDown={onMouseDown}>
      {showAddBlock && (
        <Tooltip trigger={plusButton} side="bottom" hoverOnly>
          <span css={css({ whiteSpace: 'nowrap', textAlign: 'center' })}>
            <strong>Click</strong> to add block below
          </span>
        </Tooltip>
      )}

      {menuOpen && (
        <MenuList
          root
          open={menuOpen}
          onChangeOpen={onChangeMenuOpen}
          trigger={menuButton}
          dropdown
          side="left"
        >
          {showHideButton}
          <MenuItem icon={<Duplicate />} onSelect={onDuplicate}>
            Duplicate
          </MenuItem>
          {onCopyHref && (
            <MenuItem icon={<Link />} onSelect={onCopyHref}>
              Copy reference
            </MenuItem>
          )}
          {children}
          {aiButton}
          {turboAiButton}
          <MenuItem disabled>
            <hr css={{ color: cssVar('highlightColor') }} />
          </MenuItem>
          {/* onDelete can be disabled by the parent component */}
          {isThisBlockUsedInCalculations ? (
            <DeleteWithDepsMenuItem
              blockInfo={dependenciesForBlock[0]}
              onSelect={typeof onDelete === 'function' ? onDelete : noop}
            />
          ) : typeof onDelete === 'function' ? ( // dependency graph
            <MenuItem icon={<Delete />} onSelect={onDelete}>
              Delete
            </MenuItem>
          ) : null}
        </MenuList>
      )}

      <Tooltip trigger={menuButton} side="bottom" hoverOnly>
        <span
          css={css([
            p12Regular,
            setCssVar('currentTextColor', cssVar('backgroundColor')),
            { whiteSpace: 'nowrap', textAlign: 'center' },
          ])}
        >
          <strong
            css={css([
              p12Medium,
              setCssVar('currentTextColor', cssVar('backgroundColor')),
            ])}
          >
            Drag
          </strong>{' '}
          to move
          <br />
          <strong
            css={css([
              p12Medium,
              setCssVar('currentTextColor', cssVar('backgroundColor')),
            ])}
          >
            Click
          </strong>{' '}
          for options
        </span>
      </Tooltip>
    </div>
  );
};

const EyeLabel = () => (
  <div css={eyeLabelStyles} contentEditable={false}>
    <Hide />
  </div>
);
