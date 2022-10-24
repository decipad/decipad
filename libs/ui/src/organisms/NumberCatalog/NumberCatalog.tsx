import { css } from '@emotion/react';
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { p12Bold, smallestDesktop } from '../../primitives';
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
  top: 0,
  bottom: 0,
  display: 'flex',
  alignItems: 'center',
  [`@media (max-width: ${smallestDesktop.landscape.width}px)`]: {
    display: 'none',
  },
});

const borderRadius = '12px';

const menuStyles = css({
  border: '1px solid #E5E9F0',
  borderRadius,
  width: '280px',
  userSelect: 'none',
});

const menuHeaderStyles = css({
  ...p12Bold,
  padding: '11px 15px 9px',
  backgroundColor: '#f9fbff',
  textTransform: 'uppercase',
  borderRadius,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
  color: '#AAB1BD',
});

const menuBodyStyles = css({
  background: '#fff',
  borderRadius,
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
});
