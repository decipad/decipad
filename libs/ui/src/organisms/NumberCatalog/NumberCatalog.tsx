import { AutocompleteName } from '@decipad/language';
import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { SmartRefDragCallback } from '@decipad/editor-utils';
import { smallestDesktop } from '../../primitives';
import { NumberCatalogItem } from './NumberCatalogItem';

interface NumberCatalogProps {
  onDragStart: SmartRefDragCallback;
}

export const NumberCatalog = ({ onDragStart }: NumberCatalogProps) => {
  const computer = useComputer();
  const names = computer.getNamesDefined$.useWithSelector(selectCatalogNames);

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

function selectCatalogNames(items: AutocompleteName[]) {
  return items.flatMap(({ kind, type, name, blockId }) => {
    if (
      kind === 'variable' &&
      name &&
      blockId &&
      ['boolean', 'date', 'number', 'string', 'range'].includes(type.kind)
    ) {
      return [{ name, blockId }];
    }

    return [];
  });
}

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
  padding: '8px 8px 8px 15px',
  backgroundColor: '#f9fbff',
  textTransform: 'uppercase',
  borderRadius,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
  fontWeight: 600,
  fontSize: '12px',
  color: '#AAB1BD',
});

const menuBodyStyles = css({
  padding: '8px 8px 8px 15px',
  background: '#fff',
  borderRadius,
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
});
