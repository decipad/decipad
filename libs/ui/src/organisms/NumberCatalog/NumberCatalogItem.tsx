import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { DragEvent } from 'react';
import { CodeResult } from '../CodeResult/CodeResult';

interface NumberProps {
  name: string;
  blockId: string;
  onDragStart: (blockId: string) => (e: DragEvent) => void;
}

export const NumberCatalogItem = ({
  name,
  blockId,
  onDragStart,
}: NumberProps) => {
  const result = useComputer().getBlockIdResult$.use(blockId);

  if (
    result?.type !== 'computer-result' ||
    result?.result.type.kind === 'type-error'
  ) {
    return null;
  }

  return (
    <div css={numberItemStyles} draggable onDragStart={onDragStart(blockId)}>
      <span css={varNameStyles}>{name}</span>{' '}
      <span css={resultStyles}>
        <CodeResult {...result.result} />
      </span>
    </div>
  );
};

const numberItemStyles = css({
  paddingTop: '4px',
  paddingBottom: '4px',
});

const varNameStyles = css({
  textAlign: 'left',
  verticalAlign: 'top',
  fontSize: '14px',
  fontFamily: 'Inter',
  letterSpacing: '-0.800000011920929%',
  lineHeight: '136.00000143051147%',
  fontWeight: 800,
  color: '#000',
});

const resultStyles = css({
  textAlign: 'left',
  verticalAlign: 'top',
  fontSize: '14px',
  fontFamily: 'Inter',
  letterSpacing: '-0.800000011920929%',
  lineHeight: '136.00000143051147%',
  fontWeight: 800,
  color: '#8ccf1f',
});
