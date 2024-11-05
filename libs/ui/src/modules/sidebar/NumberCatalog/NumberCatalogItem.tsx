/* eslint decipad/css-prop-named-variable: 0 */
import { isTableColumn, Result } from '@decipad/remote-computer';
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { formatResultPreview } from '@decipad/format';
import { useDelayedValue } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { DragHandle } from '../../../icons';
import { cssVar, p14Medium } from '../../../primitives';
import { CodeResult } from '../../editor';
import { useComputer } from '@decipad/editor-hooks';
import { isTable } from '@decipad/computer-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import {
  ImportElementSource,
  ImportElementSourcePretty,
} from '@decipad/editor-types';
import { FC, HTMLProps, ReactNode } from 'react';

type NumberProps = {
  name: string;
  blockId: string;
  onDragStart?: SmartRefDragCallback;
  onDragEnd?: (e: React.DragEvent) => void;
  onClick?: () => void;
  isDataTab?: boolean;

  isSelected?: boolean;
  integrationProvider?: ImportElementSource;
};

type NumberCatalogItemWithResultProps = NumberProps & { result: Result.Result };

type NumberCatalogItemStyledProps = HTMLProps<HTMLDivElement> & {
  variableName: string;
  variant: 'draggable' | 'static';
  children?: ReactNode;
};

export const NumberCatalogItemStyled: FC<NumberCatalogItemStyledProps> = ({
  variableName,
  children,
  variant,
  ...props
}) => {
  switch (variant) {
    case 'draggable':
      return (
        <div {...props} css={numberCatalogDraggableItemStyles}>
          <span data-drag-handle css={dragHandleStyles}>
            <DragHandle />
          </span>
          <span css={contentWrapperDraggable}>
            <span>{variableName}</span>
            {children}
          </span>
        </div>
      );
    case 'static':
      return (
        <div {...props} css={numberCatalogNonDraggableItemStyles}>
          <span css={contentWrapperStatic}>
            <span>{variableName}</span>
            {children}
          </span>
        </div>
      );
  }
};

const NumberCatalogItemWithResult: FC<NumberCatalogItemWithResultProps> = ({
  name,
  blockId,
  result,
  onDragStart,
  onDragEnd,
  onClick,
  integrationProvider,
  isSelected = false,
}) => {
  const { type } = result;
  const { kind } = type;

  // only display supported types
  if (
    !(
      kind === 'boolean' ||
      kind === 'date' ||
      kind === 'number' ||
      kind === 'string' ||
      kind === 'table' ||
      kind === 'column'
    )
  ) {
    return null;
  }

  const asText = formatResultPreview(result);

  const displayResultType = (res: Result.Result) => {
    if (isTable(res.type)) {
      if (isFlagEnabled('NAV_SIDEBAR') && integrationProvider) {
        return ImportElementSourcePretty[integrationProvider];
      }
      return 'Table';
    }

    if (isTableColumn(res.type)) {
      return 'Column';
    }

    if (res.type.kind === 'type-error') {
      return <CodeResult variant="inline" {...res} />;
    }

    return <CodeResult {...res} />;
  };

  return (
    <NumberCatalogItemStyled
      variant="draggable"
      onClick={onClick}
      variableName={name}
      draggable
      onDragStart={
        onDragStart &&
        onDragStart({
          blockId,
          asText,
          result,
        })
      }
      aria-selected={isSelected}
      onDragEnd={onDragEnd}
      data-testid={`number-catalogue-${name}`}
    >
      <span>{displayResultType(result)}</span>
    </NumberCatalogItemStyled>
  );
};

export const NumberCatalogItem: FC<NumberProps> = (props) => {
  const computer = useComputer();
  const undebouncedResult = computer.getBlockIdResult$.use(props.blockId);

  const result = useDelayedValue(
    undebouncedResult,
    undebouncedResult?.result == null
  );

  if (result?.result == null) {
    return null;
  }

  return <NumberCatalogItemWithResult {...props} result={result.result} />;
};

const dragHandleStyles = css({
  opacity: 0,
  height: '28px',
  width: '28px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: cssVar('textHeavy'),
  svg: {
    width: '16px',
    height: '16px',
  },
});

const numberCatalogItemStyles = css({
  padding: '4px 8px 4px 0px',
  borderRadius: '6px',
  display: 'grid',
  alignItems: 'center',
  minWidth: 0,
  minHeight: 0,
});

const numberCatalogDraggableItemStyles = css(numberCatalogItemStyles, {
  cursor: 'grab',

  // 28px is for the drag handle.
  gridTemplateColumns: '28px minmax(0, 1fr)',

  '&:hover, &[aria-selected="true"]': {
    backgroundColor: cssVar('backgroundDefault'),
    'span:first-of-type': {
      opacity: 1,
    },

    'span:last-child > span:last-child': {
      mixBlendMode: 'initial',
      color: cssVar('themeTextSubdued'),
    },
  },
});

const numberCatalogNonDraggableItemStyles = css(numberCatalogItemStyles, {
  // This would be made up by the drag handle in the "draggable" variant.
  // But we don't want to create a weird visual difference where,
  // one variant has a gap to the left and the other doesnt.
  marginLeft: '28px',

  gridTemplateColumns: 'minmax(0, 1fr)',

  '> span:first-of-type': {
    width: '100%',
  },
});

const contentWrapper = css(p14Medium, {
  position: 'relative',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  minWidth: 0,
  display: 'inline-flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',

  '> span:first-of-type': {
    maxWidth: '200px',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    display: 'inline-block',
  },
});

const contentWrapperStatic = css(contentWrapper, {
  '> svg': {
    cursor: 'pointer',
    alignSelf: 'center',
  },
});

const contentWrapperDraggable = css(contentWrapper, {
  '> span:last-of-type': {
    color: cssVar('textSubdued'),
  },
});

