import { NavigationSidebar as UINavigationSidebar } from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import type { FC } from 'react';

interface NavigationSidebarProps {}

export const NavigationSidebar: FC<NavigationSidebarProps> = ({}) => {
  return (
    <ErrorBoundary fallback={<></>}>
      <UINavigationSidebar />
    </ErrorBoundary>
  );
};
