import { css, keyframes } from '@emotion/react';
import { cssVar } from 'libs/ui/src/primitives';
import React, { ReactNode } from 'react';

const loadingAnimation = keyframes`
  0% { background-color: ${cssVar('backgroundDefault')}; }
  50% { background-color: ${cssVar('backgroundHeavier')}; }
  100% { background-color: ${cssVar('backgroundDefault')}; }
`;

const placeholderAnimation = css`
  animation: ${loadingAnimation} 1.5s infinite;
  height: 100px;
`;

export type ImageDisplayProps = {
  src?: string;
  alt: string;
  author?: ReactNode;
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
};

export const ImageDisplay: React.FC<ImageDisplayProps> = ({
  src,
  alt,
  author,
  insertFromPreview,
}) => {
  const imageDisplayWrapperStyle = css({
    display: 'inline-block',
    width: '100%',
    breakInside: 'avoid-column',
    marginBottom: '10px',
    cursor: src ? 'pointer' : 'default',
    backgroundColor: src ? 'transparent' : cssVar('backgroundDefault'),
    ':hover': {
      opacity: src ? 0.8 : 1,
    },
  });

  const imageStyle = css({
    display: 'block',
    width: '100%',
    maxHeight: '100%',
    objectFit: 'cover',
  });

  return (
    <div
      css={imageDisplayWrapperStyle}
      onClick={() => src && insertFromPreview(src, 'api')}
    >
      {src ? (
        <img src={src} alt={alt} css={imageStyle} />
      ) : (
        <div css={placeholderAnimation} />
      )}
      <div css={authorWrapStyle}>{author || null}</div>
    </div>
  );
};

const authorWrapStyle = css({ marginTop: 4 });
