import { useEffect, useState } from 'react';

export const useIsDragging = () => {
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const onDragEnter = () => {
      setIsDragging(true);
    };
    const onDragLeave = () => {
      setIsDragging(false);
    };

    document.addEventListener('dragstart', onDragEnter);
    document.addEventListener('dragend', onDragLeave);

    return () => {
      document.removeEventListener('dragstart', onDragEnter);
      document.removeEventListener('dragend', onDragLeave);
    };
  }, [setIsDragging]);

  return isDragging;
};
