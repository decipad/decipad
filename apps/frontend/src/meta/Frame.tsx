import { ComponentProps, ReactNode, Suspense } from 'react';
import { Titled } from 'react-titled';
import { Loading } from './Loading';
import { ErrorBoundary } from './ErrorBoundary';

type FrameProps = {
  readonly title: string | null; // explicit null, omitting prop not allowed to make sure title is not forgotten when adding a page
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
} & ComponentProps<typeof ErrorBoundary>;

export const Frame: React.FC<FrameProps> = ({
  children,
  title,
  fallback = <Loading />,
  ...props
}) => (
  <ErrorBoundary {...props}>
    <Titled
      title={(parentTitle) =>
        title
          ? parentTitle
            ? `${title} | ${parentTitle}`
            : title
          : parentTitle
      }
    >
      <Suspense fallback={fallback}>{children}</Suspense>
    </Titled>
  </ErrorBoundary>
);
