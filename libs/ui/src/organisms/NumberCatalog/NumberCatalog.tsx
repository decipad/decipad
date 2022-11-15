import { SmartRefDragCallback } from '@decipad/editor-utils';
import { css } from '@emotion/react';
import { ReactNode, useState } from 'react';
import { Chevron } from '../../icons';
import { cssVar, p12Bold, smallestDesktop } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { NumberCatalogItem } from './NumberCatalogItem';

type NumberCatalogItemType = { name: string; blockId: string; type: string };

interface NumberCatalogProps {
  onDragStart: SmartRefDragCallback;
  items: NumberCatalogItemType[];
  alignment?: 'right' | 'left';
  startCollapsed?: boolean;
}

export const NumberCatalog = ({
  onDragStart,
  items = [],
  alignment = 'left',
  startCollapsed = true,
}: NumberCatalogProps) => {
  const [collapsed, setCollapsed] = useState(startCollapsed);

  function getNumberCatalogItemComponent(
    item: NumberCatalogItemType
  ): ReactNode {
    switch (item.type) {
      case 'number':
        return (
          <NumberCatalogItem
            key={item.blockId}
            name={item.name}
            blockId={item.blockId}
            onDragStart={onDragStart}
          />
        );
      case 'h1':
        return (
          <h1 css={[numberCatalogHeadingStyles, heading1Styles]}>
            {item.name}
          </h1>
        );
      case 'h2':
        return (
          <h2 css={[numberCatalogHeadingStyles, heading2Styles]}>
            {item.name}
          </h2>
        );
      case 'h3':
        return (
          <h3 css={[numberCatalogHeadingStyles, heading3Styles]}>
            {item.name}
          </h3>
        );
      default:
        return <div>{item.name}</div>;
    }
  }

  if (!items.length) {
    return null;
  }

  const handleCollapsedClick = () => {
    setCollapsed(!collapsed);
  };

  return (
    <div
      css={[
        floatyStyles,
        hideOnPrint,
        alignment === 'left' ? css({ left: '32px' }) : css({ right: '-12px' }),
      ]}
    >
      <div css={menuStyles}>
        <div css={gridHeaderNumberCatStyles} onClick={handleCollapsedClick}>
          <div css={menuHeaderStyles}>
            <span css={css({ color: cssVar('normalTextColor') })}>Numbers</span>
            <span
              css={css({
                padding: '4px 6px',
                background: cssVar('highlightColor'),
                borderRadius: '4px',
                marginLeft: '6px',
              })}
            >
              {items.length}
            </span>
          </div>
          <div css={menuHeaderChevronStyles}>
            <Chevron type={collapsed ? 'expand' : 'collapse'} />
          </div>
        </div>
        <div
          css={[menuBodyStyles, collapsed ? css({ display: 'none' }) : null]}
        >
          {items.map((item) => getNumberCatalogItemComponent(item))}
        </div>
      </div>
    </div>
  );
};

const floatyStyles = css({
  position: 'fixed',
  width: '300px',
  top: '80px',
  display: 'block',
  alignItems: 'center',
  [`@media (max-width: ${smallestDesktop.landscape.width}px)`]: {
    display: 'none',
  },
  zIndex: 1000,
});

const numberCatalogHeadingStyles = css({
  padding: '12px 16px',
  borderTop: `1px solid ${cssVar('strongHighlightColor')}`,
});

const heading1Styles = css({
  fontSize: '14px',
  fontWeight: '700',
});

const heading2Styles = css({
  fontSize: '14px',
  borderLeft: '4px',
  opacity: 0.75,
});

const heading3Styles = css({
  fontSize: '12px',
  opacity: 0.75,
});

const borderRadius = '12px';

const gridHeaderNumberCatStyles = css({
  display: 'grid',
  gridTemplateColumns: 'auto 32px',
  gridColumnGap: '16px',
  borderRadius,
  backgroundColor: cssVar('tintedBackgroundColor'),
  cursor: 'pointer',
});

const menuStyles = css({
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius,
  width: '260px',
  userSelect: 'none',
});

const menuHeaderStyles = css({
  ...p12Bold,
  padding: '11px 15px 9px',
  textTransform: 'uppercase',
  borderRadius,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
  color: cssVar('weakerTextColor'),
});

const menuHeaderChevronStyles = css({
  padding: '14.5px 12px',
  color: cssVar('weakerTextColor'),
});

const menuBodyStyles = css({
  background: cssVar('backgroundColor'),
  borderRadius,
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
  maxHeight: '50vh',
  minHeight: '40px',
  overflowY: 'auto',
  overflowX: 'hidden',
});
