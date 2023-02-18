import React, { ComponentProps, ReactNode } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

type FrameProps = {
  readonly title?: string;
  readonly children: ReactNode;
  readonly suspenseFallback?: ReactNode;
} & Omit<ComponentProps<typeof ErrorBoundary>, 'Heading'>;

export const LazyRoute: React.FC<FrameProps> = ({
  title = null,
  suspenseFallback,
  ...props
}) => <>{props.children}</>;
