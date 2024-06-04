/* eslint decipad/css-prop-named-variable: 0 */
import type { BlockDependents } from '@decipad/remote-computer';
import { css, SerializedStyles } from '@emotion/react';
import { ComponentProps, FC, HTMLProps, ReactNode, Ref, useState } from 'react';
import { ConnectDragSource } from 'react-dnd';

import { MenuItem, TriggerMenuItem, MenuList } from '../../../shared';
import { NewElementLine } from '../NewElementLine/NewElementLine';
import { Rotate } from '../../../icons';
import {
  cssVar,
  grey100,
  largestDesktop,
  mouseMovingOverTransitionDelay,
  Opacity,
  shortAnimationDuration,
} from '../../../primitives';
import { blockAlignment, editorLayout } from '../../../styles';
import { slimBlockWidth } from '../../../styles/editor-layout';
import { TabElement } from '@decipad/editor-types';
import { EditorBlock } from '../EditorBlock/EditorBlock';
import { DropLine } from '../DropLine/DropLine';
import { BlockDragHandle } from '../BlockDragHandle/BlockDragHandle';
import { Path } from 'slate';

const handleWidth = 16;
const totalSpaceWithGap = handleWidth + editorLayout.gutterGap;

export const draggingOpacity: Opacity = 0;

const horizontalDropLineStyle = css({
  position: 'absolute',
  width: '100%',
  zIndex: 2,
});

// This positioning puts the dropLine in line with the NewElementLine.
const topDropLineStyle = css({ top: '4px' });
const bottomDropLineStyle = css({ bottom: '-6px' });

const verticalDropLineStyle = css({
  position: 'absolute',
  width: 'auto',
  height: '100%',
  top: 0,
  zIndex: 2,
});
const leftDropLineStyle = css({ left: `-6px` });
const rightDropLineStyle = css({ right: '-6px' });

const hiddenEditorBlockStyle = css({
  opacity: '.5',
  transition: 'opacity .2s ease',
});
const hiddenFocusedStyle = css({
  opacity: '1',
  filter: 'unset',
});

interface DraggableBlockProps extends ComponentProps<typeof EditorBlock> {
  readonly isSelected?: boolean;
  readonly isHidden?: boolean;
  readonly isBeingDragged?: boolean;
  readonly dropLine?: 'top' | 'bottom' | 'left' | 'right';
  readonly path?: Path;

  readonly dragSource?: ConnectDragSource;
  readonly blockRef?: Ref<HTMLDivElement>;
  readonly previewRef?: Ref<HTMLDivElement>;
  readonly dependenciesForBlock?: BlockDependents[];

  readonly draggableCss?: SerializedStyles;

  readonly onMouseDown?: HTMLProps<HTMLDivElement>['onMouseDown'];
  readonly onShowHide?: (action: 'show' | 'hide') => void;
  readonly onAnnotation?: () => void;
  readonly onDelete?: (() => void) | 'none';
  readonly onDuplicate?: () => void;
  readonly onAdd?: () => void;
  readonly onPlus?: () => void;
  readonly onCopyHref?: () => void;
  readonly onMoveToTab?: (tabId: string) => void;
  readonly tabs?: Array<TabElement>;
  readonly showLine?: boolean;

  readonly onTurnInto?: (value: string) => void;
  readonly aiPanel?: {
    text: string;
    readonly visible: boolean;
    readonly toggle: () => void;
  };

  readonly turnInto?: { title: string; value: string }[];

  readonly children: ReactNode;

  readonly disableDrag?: boolean;
  readonly isMultipleSelection?: boolean;

  /** Should the icons on the left be centered?
   * Tables for example shouldnt be
   */
  readonly isCentered?: boolean;
  readonly hasPreviousSibling?: boolean;

  // Downloadable
  readonly isDownloadable?: boolean;
  readonly onDownload?: () => void;
  readonly needsUpgrade?: boolean;
}
// eslint-disable-next-line complexity
export const DraggableBlock = ({
  isSelected = false,
  isHidden = false,
  isBeingDragged = false,
  dropLine,

  dragSource,
  blockRef,
  previewRef,

  draggableCss,
  tabs = [],

  onMoveToTab,
  onMouseDown,
  onAnnotation,
  onDelete,
  onDuplicate,
  onAdd,
  onPlus,
  showLine = true,
  onShowHide,
  onCopyHref,

  dependenciesForBlock,

  onTurnInto,
  turnInto,

  blockKind,
  children,

  isMultipleSelection = false,
  disableDrag = false,
  isCentered = false,
  hasPreviousSibling,

  aiPanel,

  isDownloadable,
  onDownload,
  needsUpgrade = false,
  path,
  ...props
}: DraggableBlockProps): ReturnType<FC> => {
  const [menuOpen, setMenuOpen] = useState(false);

  const { typography } = blockAlignment[blockKind];

  const showEyeLabel = isHidden && !menuOpen;

  const dropLineEl = (
    <div
      contentEditable={false}
      css={[
        dropLine === 'top' && [horizontalDropLineStyle, topDropLineStyle],
        dropLine === 'bottom' && [horizontalDropLineStyle, bottomDropLineStyle],
        dropLine === 'left' && [verticalDropLineStyle, leftDropLineStyle],
        dropLine === 'right' && [verticalDropLineStyle, rightDropLineStyle],
      ]}
    >
      <DropLine
        variant={
          dropLine === 'left' || dropLine === 'right' ? 'inline' : 'block'
        }
      />
    </div>
  );

  return (
    <EditorBlock
      isHidden={isHidden}
      blockKind={blockKind}
      ref={blockRef}
      {...props}
    >
      <div
        ref={previewRef}
        css={[
          {
            display: 'grid',
            gridTemplateColumns: `${handleWidth}px auto`,
            gridColumnGap: `${editorLayout.gutterGap}px`,

            marginLeft: `-${totalSpaceWithGap}px`,
            transition: `margin-left ${shortAnimationDuration} ease-out`,
          },
          isBeingDragged
            ? {
                '& > *': {
                  opacity: draggingOpacity,
                },
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: totalSpaceWithGap,
                  right: 0,
                  top: 0,
                  bottom: 0,
                  background: grey100.hex,
                  borderRadius: '0.5rem',
                },
              }
            : {},
        ]}
      >
        <div
          contentEditable={false}
          ref={dragSource}
          css={[
            showEyeLabel
              ? {}
              : {
                  opacity: menuOpen ? 'unset' : 0,
                  '*:hover > &': {
                    opacity: 'unset',
                  },
                },
            {
              transition: `opacity ${shortAnimationDuration} ease-in-out ${mouseMovingOverTransitionDelay}`,

              paddingTop: typography
                ? // Align with first line of text in addition to paddingTop
                  `calc((
                  ${typography.lineHeight}
                  -
                  ${editorLayout.gutterHandleHeight()}
                ) / 2
              )`
                : 0,

              // Draw over following blocks instead of increasing the current block's height
              height: 0,
            },
            isCentered && {
              marginTop: 8,
              marginLeft: '-32px',
            },
            draggableCss,
          ]}
        >
          {!disableDrag && (
            <BlockDragHandle
              menuOpen={menuOpen}
              isHidden={isHidden}
              isMultipleSelection={isMultipleSelection}
              dependenciesForBlock={dependenciesForBlock}
              onMouseDown={onMouseDown}
              onChangeMenuOpen={setMenuOpen}
              onPlus={onPlus}
              onAnnotation={onAnnotation}
              onDelete={onDelete}
              onDuplicate={onDuplicate}
              onShowHide={onShowHide}
              onMoveToTab={onMoveToTab}
              tabs={tabs}
              showEyeLabel={showEyeLabel}
              showAddBlock={!isHidden}
              onCopyHref={onCopyHref}
              aiPanel={aiPanel}
              isDownloadable={isDownloadable}
              onDownload={onDownload}
              needsUpgrade={needsUpgrade}
              path={path}
            >
              {!isMultipleSelection &&
                turnInto != null &&
                turnInto.length > 0 && (
                  <MenuList
                    itemTrigger={
                      <TriggerMenuItem icon={<Rotate />}>
                        Turn into
                      </TriggerMenuItem>
                    }
                  >
                    {turnInto.map((option) => (
                      <MenuItem
                        key={option.value}
                        onSelect={() => onTurnInto?.(option.value)}
                      >
                        {option.title}
                      </MenuItem>
                    ))}
                  </MenuList>
                )}
            </BlockDragHandle>
          )}
        </div>
        <div
          css={[
            isHidden ? hiddenEditorBlockStyle : {},
            isSelected || menuOpen ? hiddenFocusedStyle : {},
            // Duplication from `EditorBlock` but forces any rogue elements not to overflow.
            { maxWidth: slimBlockWidth, width: '100%' },
          ]}
        >
          {(dropLine === 'top' || dropLine === 'left') && dropLineEl}
          <NewElementLine
            onAdd={onAdd}
            show={showLine}
            hasPreviousSibling={hasPreviousSibling}
          />
          <div css={selectedBlockStyles(menuOpen)}>{children}</div>

          {(dropLine === 'bottom' || dropLine === 'right') && dropLineEl}
        </div>
      </div>
    </EditorBlock>
  );
};

const selectedBlockStyles = (menuOpen: boolean) =>
  css(
    menuOpen && {
      'blockquote, h2, h3, .block-p': {
        backgroundColor: cssVar('backgroundDefault'),
        boxShadow: `0px 0px 0px 100vmin ${cssVar('backgroundDefault')}`,
        clipPath: `inset(0 -8px 0 -8px round 8px)`,
      },
      '.block-table': {
        backgroundColor: cssVar('backgroundDefault'),
        boxShadow: `0px 0px 0px 100vmin ${cssVar('backgroundDefault')}`,
        clipPath: `inset(0 -${largestDesktop.landscape.width}px 0 -20px round 8px)`,
      },
      '.block-code': {
        backgroundColor: cssVar('backgroundDefault'),
        clipPath: `inset(0 -8px 0 -8px round 8px)`,
      },
      '.block-figure': {
        clipPath: `inset(0 -8px 0 -8px round 8px)`,
        filter: 'brightness(0.9)',
      },
      '.block-li': {
        backgroundColor: cssVar('backgroundDefault'),
        boxShadow: `0px 0px 0px 100vmin ${cssVar('backgroundDefault')}`,
        clipPath: 'inset(-2px -8px -2px -8px round 8px)',
      },
    }
  );
