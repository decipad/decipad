import { SmartRefDragCallback } from '@decipad/editor-utils';
import { css } from '@emotion/react';
import { ReactNode, useState } from 'react';
import { Chevron, Link } from '../../icons';
import { cssVar, p12Bold, p12Medium, smallestDesktop } from '../../primitives';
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
      case 'h2':
        return (
          <a href={`#${item.blockId}`}>
            <span css={[numberCatalogHeadingStyles, heading2Styles]}>
              <span>{item.name}</span>
              <Link />
            </span>
          </a>
        );
      case 'h3':
        return (
          <a href={`#${item.blockId}`}>
            <span css={[numberCatalogHeadingStyles, heading3Styles]}>
              <span>{item.name}</span>
              <Link />
            </span>
          </a>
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
        <div
          css={[
            gridHeaderNumberCatStyles,
            collapsed
              ? css({
                  borderBottomLeftRadius: borderRadius,
                  borderBottomRightRadius: borderRadius,
                })
              : null,
          ]}
          onClick={handleCollapsedClick}
        >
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
              {items.filter((item) => item.type === 'number').length}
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

const numberCatalogHeadingStyles = css(p12Medium, {
  padding: '12px 6px 12px 16px',
  borderTop: `1px solid ${cssVar('strongHighlightColor')}`,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  borderLeft: `4px solid ${cssVar('strongHighlightColor')}`,
  '&:hover': {
    cursor: 'pointer',
    backgroundColor: cssVar('strongHighlightColor'),
  },
  span: {
    flex: 1,
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  svg: {
    flex: '0 0 16px',
    width: '16px',
    height: '16px',
    display: 'inline',
  },
});

const heading2Styles = css({});

const heading3Styles = css({});

const borderRadius = '12px';

const gridHeaderNumberCatStyles = css({
  display: 'grid',
  gridTemplateColumns: 'auto 32px',
  gridColumnGap: '16px',
  borderTopLeftRadius: borderRadius,
  borderTopRightRadius: borderRadius,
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
