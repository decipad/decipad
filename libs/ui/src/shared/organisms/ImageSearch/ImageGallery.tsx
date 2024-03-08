import { css } from '@emotion/react';
import { smallestDesktop } from 'libs/ui/src/primitives';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';
import React from 'react';
import { ImageDisplay } from './ImageDisplay';

export interface ImageGalleryProps {
  imageUrls: string[];
  loading: boolean;
  count: number;
  apiSource: string;
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
}

const galleryStyle = css`
  column-count: 2;
  column-gap: 10px;
  padding: 4px;
  width: 100%;

  @media (max-width: ${smallestDesktop.portrait.width}px) {
    column-count: 1;
  }
`;

const tabsContentScrollStyles = css(
  {
    maxHeight: '400px',
    width: 'calc(100% + 8px)',
  },
  deciOverflowYStyles
);

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  imageUrls,
  loading,
  count,
  apiSource,
  insertFromPreview,
}) => (
  <div css={tabsContentScrollStyles}>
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
    <div>Powered by {apiSource}</div>
  </div>
);
