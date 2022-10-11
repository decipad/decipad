import { AutocompleteName } from '@decipad/language';
import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { smallestDesktop } from '../../primitives';
import { Number } from './Number';

export const NumberCatalog: React.FC = () => {
  const computer = useComputer();

  const names = computer.getNamesDefined$.useWithSelector((items) =>
    items.filter(elligibleResult)
  );

  return (
    <div css={floatyStyles}>
      <div css={menuStyles}>
        <div css={menuHeaderStyles}>Numbers ({names.length})</div>
        <div css={menuBodyStyles}>
          {names.map((name) => (
            <Number key={name.blockId} name={name} />
          ))}
        </div>
      </div>
    </div>
  );
};

function elligibleResult({ kind, type }: AutocompleteName) {
  if (kind !== 'variable') {
    return false;
  }

  return ['boolean', 'date', 'number', 'string', 'range'].includes(type.kind);
}

const floatyStyles = css({
  position: 'fixed',
  zIndex: 10,
  left: '32px',
  width: '300px',
  [`@media (max-width: ${smallestDesktop.landscape.width}px)`]: {
    display: 'none',
  },
});

const borderRadius = '12px';

const menuStyles = css({
  border: '1px solid #E5E9F0',
  borderRadius,
  width: '280px',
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
