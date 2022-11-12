import { SmartRefDragCallback } from '@decipad/editor-utils';
import { css } from '@emotion/react';
import { cssVar, p12Bold, smallestDesktop } from '../../primitives';
import { NumberCatalogItem } from './NumberCatalogItem';

interface NumberCatalogProps {
  onDragStart: SmartRefDragCallback;
  names: { name: string; blockId: string }[];
}

export const NumberCatalog = ({
  onDragStart,
  names = [],
}: NumberCatalogProps) => {
  if (!names.length) {
    return null;
  }

  return (
    <div css={floatyStyles}>
      <div css={menuStyles}>
        <div css={menuHeaderStyles}>Numbers ({names.length})</div>
        <div css={menuBodyStyles}>
          {names.map(({ name, blockId }) => (
            <NumberCatalogItem
              key={blockId}
              name={name}
              blockId={blockId}
              onDragStart={onDragStart}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const floatyStyles = css({
  position: 'fixed',
  left: '32px',
  width: '300px',
  top: '80px',
  display: 'block',
  alignItems: 'center',
  [`@media (max-width: ${smallestDesktop.landscape.width}px)`]: {
    display: 'none',
  },
});

const borderRadius = '12px';

const menuStyles = css({
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius,
  width: '280px',
  userSelect: 'none',
});

const menuHeaderStyles = css({
  ...p12Bold,
  padding: '11px 15px 9px',
  backgroundColor: cssVar('tintedBackgroundColor'),
  textTransform: 'uppercase',
  borderRadius,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
  color: cssVar('weakerTextColor'),
});

const menuBodyStyles = css({
  background: cssVar('backgroundColor'),
  borderRadius,
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
  maxHeight: '50vh',
  minHeight: '200px',
  overflowY: 'scroll',
});
