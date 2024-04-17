import { onboard } from '@decipad/routing';
import type { FC, ReactNode } from 'react';
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { BehaviorSubject } from 'rxjs';
import { useRequiresOnboarding } from './useRequiresOnboarding';

const DISABLE_WAITING_LIST = false;

interface RequireOnboardProps {
  readonly children: ReactNode;
}

export const PreOnboardingPath = new BehaviorSubject('/');

export const RequireOnboard: FC<RequireOnboardProps> = DISABLE_WAITING_LIST
  ? ({ children }) => <>{children}</>
  : ({ children }) => {
      const requiresOnboarding = useRequiresOnboarding();
      const { pathname } = useLocation();

      useEffect(() => {
        PreOnboardingPath.next(pathname);
      }, [pathname]);

      return requiresOnboarding && !navigator.webdriver ? (
        <Navigate replace to={onboard({}).$} />
      ) : (
        <>{children}</>
      );
    };
