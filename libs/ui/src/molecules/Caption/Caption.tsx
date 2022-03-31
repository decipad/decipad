import { FC, ReactNode } from 'react';

interface CaptionProps {
  children: ReactNode;
}

export const Caption = ({ children }: CaptionProps): ReturnType<FC> => {
  return <div>{children}</div>;
};
