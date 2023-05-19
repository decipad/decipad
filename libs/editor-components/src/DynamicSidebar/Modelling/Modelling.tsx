import { useMemo } from 'react';

import { SmartRefDragCallback } from '@decipad/editor-utils';
import { css } from '@emotion/react';

import FormulaList from './FormulaList/FormulaList';

type FormulaListItemProps = {
  name: string;
  blockId: string;
  type: 'h2' | 'h3' | 'var';
};

interface ModellingProps {
  search: string;
  onDragStart: SmartRefDragCallback;
  onDragEnd: (e: React.DragEvent) => void;
  items: FormulaListItemProps[];
}

function Modelling({ search, items, onDragStart, onDragEnd }: ModellingProps) {
  const filteredItems = useMemo(() => {
    const formulas = items;
    if (!search) {
      return formulas;
    }

    return formulas.filter((item) => {
      return item.name.toLowerCase().includes(search.toLowerCase());
    });
  }, [search]);

  return (
    <div css={fadeUp}>
      <FormulaList
        items={filteredItems}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      />
    </div>
  );
}

const fadeUp = css({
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
