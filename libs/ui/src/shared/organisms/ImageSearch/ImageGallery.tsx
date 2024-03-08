// ImageGallery.tsx
import { css } from '@emotion/react';
import React from 'react';
import { ImageDisplay } from './ImageDisplay';

export interface ImageGalleryProps {
  imageUrls: string[];
  loading: boolean;
  count: number;
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
}

const galleryStyle = css`
  column-count: 4; // number of columns
  column-gap: 10px;
  padding: 10px;
  width: 100%;

  @media (max-width: 768px) {
    column-count: 2; // fewer columns for smaller screens
  }

  @media (max-width: 480px) {
    column-count: 1; // single column for very small screens
  }
`;

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  imageUrls,
  loading,
  count,
  insertFromPreview,
}) => (
  <div css={galleryStyle}>
    {loading
      ? Array.from({ length: count }, (_, index) => (
          <ImageDisplay
            key={index}
            alt={'Loading...'}
            insertFromPreview={insertFromPreview}
          />
        ))
      : imageUrls.map((url, index) => (
          <ImageDisplay
            insertFromPreview={insertFromPreview}
            key={index}
            src={url}
            alt={'Image from API'}
          />
        ))}
  </div>
);
