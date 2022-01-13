import { FC, ReactNode } from 'react';

interface DropHandlerProps {
  readonly children: ReactNode;
}

export function DropHandler({ children }: DropHandlerProps): ReturnType<FC> {
  return <>{children}</>;
}
