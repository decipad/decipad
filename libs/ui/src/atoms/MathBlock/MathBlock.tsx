import { css } from '@emotion/react';
import { FC, useEffect, useState } from 'react';
import MathJax from 'react-mathjax-preview';
import { useComputer } from '@decipad/react-contexts';

const functionResultStyles = css({
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  display: 'inline',
  verticalAlign: 'baseline',
  lineHeight: 1.2,
});

type MathBlockProps = {
  blockId?: string;
};

export const MathBlock: FC<MathBlockProps> = ({ blockId }) => {
  const computer = useComputer();
  const [math, setMath] = useState('');

  useEffect(() => {
    if (blockId) {
      const sub = computer.blockToMathML$(blockId).subscribe(setMath);
      return () => sub.unsubscribe();
    }
    return undefined;
  }, [blockId, computer]);

  return (
    <div data-highlight-changes css={functionResultStyles}>
      <MathJax math={math}></MathJax>
    </div>
  );
};
