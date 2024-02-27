import React from 'react';

type ImageDisplayProps = {
  src?: string;
  alt: string;
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
};

const ImageDisplay: React.FC<ImageDisplayProps> = ({
  src,
  alt,
  insertFromPreview,
}) =>
  src ? (
    <img
      src={src}
      alt={alt}
      onClick={() => {
        insertFromPreview(src, 'api');
      }}
      style={{
        maxWidth: '100%',
        maxHeight: '200px',
        objectFit: 'cover',
        cursor: 'pointer',
      }}
    />
  ) : null;

export default ImageDisplay;
