import { css, keyframes } from '@emotion/react';
import React from 'react';

// Define the loading animation
const loadingAnimation = keyframes`
  0% { background-color: #eee; }
  50% { background-color: #ddd; }
  100% { background-color: #eee; }
`;

// Apply the animation to a placeholder style
const placeholderAnimation = css`
  animation: ${loadingAnimation} 1.5s infinite;
  height: 200px;
`;

type ImageDisplayProps = {
  src?: string;
  alt: string;
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
};

const ImageDisplay: React.FC<ImageDisplayProps> = ({
  src,
  alt,
  insertFromPreview,
}) => {
  const imageDisplayWrapperStyle = css(
    {
      display: 'block',
      width: '100%',
      minHeight: '200px',
      objectFit: 'cover',
      cursor: src ? 'pointer' : 'default',
      backgroundColor: src ? 'transparent' : '#eee',
      animation: src ? undefined : `${loadingAnimation} 1.5s infinite`,
    },
    src ? placeholderAnimation : null
  );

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

export default ImageDisplay;
