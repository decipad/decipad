/* eslint decipad/css-prop-named-variable: 0 */
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { css } from '@emotion/react';
import { ReactNode, useState } from 'react';
import { hideOnPrint } from '../../../styles/editor-layout';
import { NumberCatalogHeading } from './NumberCatalogHeading';
import { NumberCatalogItem } from './NumberCatalogItem';
import { cssVar, p14Medium } from '../../../primitives';

export type NumberCatalogItemType = {
  name: string;
  blockId: string;
  type: 'h2' | 'h3' | 'var';
  currentTab: boolean;
  dataTab: boolean;

  isSelected?: boolean;
};

interface NumberCatalogProps {
  onDragStart?: SmartRefDragCallback;
  onDragEnd?: (e: React.DragEvent) => void;
  items: Record<string, NumberCatalogItemType[]>;
  alignment?: 'right' | 'left';

  editVariable: (id: string) => void;
}

export const NumberCatalog = ({
  onDragStart,
  onDragEnd,
  items = {},
  editVariable,
}: NumberCatalogProps) => {
  const [expandedHeadings, setExpandedHeadings] = useState<Record<string, boolean>>({});

  // Toggles the heading's expanded state
  const toggleHeading = (blockId: string) => {
    setExpandedHeadings((prev) => ({
      ...prev,
      [blockId]: !prev[blockId], // Toggle the state for this heading
    }));
  };

  function getNumberCatalogItemComponent(
    item: NumberCatalogItemType,
    isExpanded: boolean
  ): ReactNode {
    switch (item.type) {
      case 'h2':
      case 'h3':
        return (
          <div key={item.blockId}>
            <NumberCatalogHeading
              key={item.blockId}
              {...item}
              isHeadingExpanded={expandedHeadings[item.blockId] || false}
              setIsHeadingExpanded={() => toggleHeading(item.blockId)}
            />
          </div>
        )
      case 'var':
        if (isExpanded) {
          return (
            <NumberCatalogItem
              key={item.blockId}
              name={item.name}
              blockId={item.blockId}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onClick={() => editVariable(item.blockId)}
              isDataTab={item.dataTab}
              isSelected={item.isSelected}
            />
          );
        }
        return null;
      default:
        return null;
    }
  }

  return (
    <div css={wrapperStyles}>
      <div css={numberCatalogMenuStyles}>
        <div css={menuBodyStyles}>
          {Object.keys(items).map((tab) => (
            <div key={tab} css={groupStyles}>
              {Object.keys(items).length > 1 && (
                <span css={groupHeadingStyles}>{tab}:</span>
              )}
              {items[tab].map((item, index) => {
                const isExpanded = item.type === 'h3' ? expandedHeadings[item.blockId] : true;

                if (item.type === 'h3') {
                  return getNumberCatalogItemComponent(item, isExpanded);
                } else if (item.type === 'var') {
                  const prevItem = items[tab][index - 1];
                  if (prevItem?.type === 'h3' && expandedHeadings[prevItem.blockId]) {
                    return getNumberCatalogItemComponent(item, true);
                  }
                }
                return null;
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const wrapperStyles = css(hideOnPrint, {
  width: '100%',
});

const borderRadius = '16px';

const numberCatalogMenuStyles = css({
  borderRadius,
  userSelect: 'none',
});

const menuBodyStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  minHeight: '40px',
  overflowX: 'hidden',
});

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '4px 0',

  '&:not(:last-child)': {
    borderBottom: `1px solid ${cssVar('borderSubdued')}`,
  },
});

const groupHeadingStyles = css(p14Medium, {
  color: cssVar('textSubdued'),
  padding: '4px 8px',
});
