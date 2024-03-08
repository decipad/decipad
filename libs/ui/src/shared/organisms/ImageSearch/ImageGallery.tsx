import { noop } from '@decipad/utils';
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
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
  padding: 10px;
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
            insertFromPreview={noop}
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
