import { css } from '@emotion/react';
import FormulaList from './FormulaList/FormulaList';
// import TableList from './TableList/TableList';

function Modelling({ items, onDragStart, onDragEnd }: any) {
  return (
    <div css={fade_up}>
      <FormulaList
        items={items}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      />
      {/* <TableList /> */}
    </div>
  );
}

const fade_up = css({
  animation: 'fade-up 0.3s ease',
  '@keyframes fade-up': {
    '0%': {
      opacity: '0',
      transform: 'translateY(20px)',
    },
    '100%': {
      opacity: '1',
      transform: 'translateY(0)',
    },
  },
});

export default Modelling;
