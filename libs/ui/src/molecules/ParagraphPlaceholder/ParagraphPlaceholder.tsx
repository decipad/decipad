import { css } from '@emotion/react';
import { FC, useEffect, useState } from 'react';
import { Placeholder } from '../../atoms';

const paragraphWrapperStyles = css({
  display: 'grid',
  gap: '12px',
  gridTemplateRows: 'repeat(4, 28px)',
  '& > div': {
    display: 'grid',
  },
});

export const ParagraphPlaceholder = (): ReturnType<FC> => {
  const [sizes, setSizes] = useState([100, 100, 100, 100]);

  useEffect(() => {
    const randomWidth = () => Math.random() * (100 - 85) + 85;
    setSizes([randomWidth(), randomWidth(), randomWidth(), randomWidth()]);
  }, []);

  return (
    <div css={paragraphWrapperStyles}>
      {sizes.map((size, i) => (
        <div key={`${size}-${i}`} css={{ maxWidth: `${size}%` }}>
          <Placeholder />
        </div>
      ))}
    </div>
  );
};
