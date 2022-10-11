import { AutocompleteName } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { CodeResult } from '../CodeResult/CodeResult';

export const Number = ({ name }: { name: AutocompleteName }) => {
  const result = useComputer().getBlockIdResult$.use(name.blockId ?? '');

  if (
    result?.type !== 'computer-result' ||
    result?.result.type.kind === 'type-error'
  ) {
    return null;
  }

  return (
    <div css={numberItemStyles}>
      <span css={varNameStyles}>{name.name}</span>{' '}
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
