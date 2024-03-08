import { css, keyframes } from '@emotion/react';
import { cssVar } from 'libs/ui/src/primitives';
import React from 'react';

// Define the loading animation
const loadingAnimation = keyframes`
  0% { background-color: ${cssVar('backgroundDefault')}; }
  50% { background-color: ${cssVar('backgroundHeavier')}; }
  100% { background-color:  ${cssVar('backgroundDefault')}; }
`;

// Apply the animation to a placeholder style
const placeholderAnimation = css`
  animation: ${loadingAnimation} 1.5s infinite;
  height: 200px;
`;

export type ImageDisplayProps = {
  src?: string;
  alt: string;
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
};

export const ImageDisplay: React.FC<ImageDisplayProps> = ({
  src,
  alt,
  insertFromPreview,
}) => {
  const imageDisplayWrapperStyle = css(src ? placeholderAnimation : null, {
    display: 'block',
    width: '100%',
    minHeight: '200px',
    objectFit: 'cover',
    cursor: src ? 'pointer' : 'default',
    backgroundColor: src ? 'transparent' : cssVar('backgroundDefault'),
    animation: src ? undefined : `${loadingAnimation} 1.5s infinite`,
  });

  return (
    <div
      css={imageDisplayWrapperStyle} // Apply animation only if src is not provided
      onClick={() => {
        if (src) {
          insertFromPreview(src, 'api');
        }
      }}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'cover' }}
        />
      ) : null}
    </div>
  );
};
