/* eslint decipad/css-prop-named-variable: 0 */
import { BlockDependents } from '@decipad/computer';
import { noop, once } from '@decipad/utils';
import { css } from '@emotion/react';
import {
  ChatCompletionRequestMessageFunctionCall,
  CreateChatCompletionResponse,
} from 'openai';
import { FC, HTMLProps, ReactNode, useCallback, useState } from 'react';
import {
  findNodeKey,
  findNodePath,
  insertNodes,
  removeNodes,
  useEditorState,
} from '@udecode/plate';
import { MyValue, TopLevelValue } from '@decipad/editor-types';
import { markdownToValues, valuesToMarkup } from '@decipad/editor-utils';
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
import { componentCssVars, cssVar, p12Medium } from '../../primitives';
import { editorLayout } from '../../styles';
import { useEventNoEffect } from '../../utils/useEventNoEffect';
import { hideOnPrint } from '../../styles/editor-layout';
import { useToast } from '@decipad/toast';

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
    background: cssVar('backgroundDefault'),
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
  readonly dependenciesForBlock?: BlockDependents[];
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
    <MenuItem icon={<Sparkles />} onSelect={aiPanel.toggle} isNew>
      AI assistance
    </MenuItem>
  ) : null;

  const state = useEditorState<MyValue>();
  const toast = useToast();

  const handleFunctionCall = (
    call: ChatCompletionRequestMessageFunctionCall,
    doc: string,
    linePaths: [number][]
  ) => {
    console.log(doc, call.name, JSON.parse(call.arguments as string));
    switch (call.name) {
      case 'insert_content': {
        if (!call.arguments) throw new Error("Didn't receive arguments");

        const args: { text: string; line: number } = JSON.parse(call.arguments);
        if (typeof args.text !== 'string' || typeof args.line !== 'number')
          throw new Error('Arguments have wrong type');

        const values = markdownToValues(args.text);

        insertNodes(state, values, {
          at: linePaths[args.line - 1],
        });
        return;
      }
      case 'replace_lines': {
        if (!call.arguments) throw new Error("Didn't receive arguments");

        const args: { from: number; optional_to?: number; text: string } =
          JSON.parse(call.arguments);
        if (
          typeof args.from !== 'number' ||
          (args.optional_to !== undefined &&
            typeof args.optional_to !== 'number') ||
          typeof args.text !== 'string'
        )
          throw new Error('Arguments have wrong type');

        const to =
          args.optional_to === undefined ? args.from : args.optional_to + 1;
        const nodes = linePaths.slice(args.from - 1, to);
        const deduplicatedNodes = [...new Set(nodes)];
        console.log('nodes', nodes);
        console.log('deduped', deduplicatedNodes);
        console.log('state', state);
        deduplicatedNodes.reverse().forEach((path) => {
          removeNodes(state, {
            at: path,
          });
          console.log('path', path);
        });

        const values = markdownToValues(args.text);

        insertNodes(state, values, {
          at: linePaths[args.from - 2],
        });

        return;
      }
      default: {
        throw new Error('Unknown function call');
      }
    }
  };

  const onTurboAI = async () => {
    const [document, lineNodes] = valuesToMarkup(state.children);
    const prompt = window.prompt('What do you want?');
    try {
      const res = await fetch('/api/ai/complete-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ document, prompt }),
      });
      if (res.status !== 200) {
        console.error(res);
        throw new Error('Responded with error.');
      }
      const completionResponse =
        (await res.json()) as CreateChatCompletionResponse;

      console.log('compeltionResponse', completionResponse);
      const { message } = completionResponse.choices[0];
      if (!message) {
        throw new Error('No message in response.');
      }

      if (message.function_call) {
        const result = handleFunctionCall(
          message.function_call,
          document,
          lineNodes
        );
        console.log('result', result);
      }
    } catch (e) {
      toast('Something went wrong with your AI request.', 'error');
      console.error(e);
    }
  };

  const turboAiButton = (
    <MenuItem icon={<Sparkles />} onSelect={onTurboAI} isNew>
      Turbo AI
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
            <hr css={{ color: cssVar('backgroundDefault') }} />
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
            p12Medium,
            { color: componentCssVars('TooltipText') },
            { whiteSpace: 'nowrap', textAlign: 'center' },
          ])}
        >
          <strong css={[p12Medium, { color: componentCssVars('TooltipText') }]}>
            Drag
          </strong>{' '}
          to move
          <br />
          <strong css={[p12Medium, { color: componentCssVars('TooltipText') }]}>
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
