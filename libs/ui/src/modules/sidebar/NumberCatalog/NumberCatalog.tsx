/* eslint decipad/css-prop-named-variable: 0 */
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { css } from '@emotion/react';
import { ReactNode, useState, useEffect } from 'react';
import { hideOnPrint } from '../../../styles/editor-layout';
import { NumberCatalogHeading } from './NumberCatalogHeading';
import { NumberCatalogItem } from './NumberCatalogItem';
import { cssVar, p14Medium } from '../../../primitives';
import {
  blockSelectionSelectors,
} from '@udecode/plate-selection';
import { Pencil } from '../../../icons/user-icons';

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

  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // blockSelectionSelectors is not changing
  const [blockSelectedIds, setBlockSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const newBlockSelectedIds = blockSelectionSelectors.selectedIds() as Set<string>;
    setBlockSelectedIds(newBlockSelectedIds);
    console.log("newBlockSelectedIds", Array.from(newBlockSelectedIds));
  }, []);

  function getNumberCatalogItemComponent(
    item: NumberCatalogItemType
  ): ReactNode {
    switch (item.type) {
      case 'h2':
      case 'h3':
        return <NumberCatalogHeading key={item.blockId} {...item} />;
      case 'var':
        return (
          <NumberCatalogItem
            key={item.blockId}
            name={item.name}
            blockId={item.blockId}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onClick={() => {
              editVariable(item.blockId);
              setSelectedItem(item.blockId);
            }}
            isDataTab={item.dataTab}
            isSelected={item.isSelected || blockSelectedIds.has(item.blockId) || item.blockId === selectedItem}
          />
        );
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
              {items[tab].map((item) => getNumberCatalogItemComponent(item))}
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
