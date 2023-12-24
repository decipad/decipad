import { css } from '@emotion/react';
import { FC, useEffect, useState } from 'react';
import MathJax from 'react-mathjax-preview';
import { CodeResultProps } from '../../types';
import { Tooltip } from '../Tooltip/Tooltip';
import { isElement } from '@udecode/plate-common';
import { useComputer } from '@decipad/react-contexts';
import { getDefined } from '@decipad/utils';

const functionResultStyles = css({
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  display: 'inline',
  verticalAlign: 'baseline',
  lineHeight: 1.2,
});

export const FunctionResult: FC<CodeResultProps<'function'>> = ({
  element,
}) => {
  const computer = useComputer();
  const { id } = getDefined(element);
  const [math, setMath] = useState('');
  useEffect(() => {
    const sub = computer.blockToMathML$(id).subscribe(setMath);
    return () => sub.unsubscribe();
  }, [computer, id]);
  const trigger =
    isElement(element) && math ? (
      <span data-highlight-changes css={functionResultStyles}>
        <MathJax math={math}></MathJax>
      </span>
    ) : (
      <span>ƒ</span>
    );

  return <Tooltip trigger={trigger}>Function</Tooltip>;
};
