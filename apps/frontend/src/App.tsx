import { isFlagEnabled } from '@decipad/feature-flags';
import { useCanUseDom, lazyLoad } from '@decipad/react-utils';
import { notebooks, onboard, playground, workspaces } from '@decipad/routing';
import { FeatureFlagsSwitcher } from '@decipad/ui';
import { useMemo, type FC } from 'react';
import { createPortal } from 'react-dom';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { Onboard } from './Onboard/Onboard';
import { RequireOnboard } from './Onboard/RequireOnboard';
import { ErrorPage, LazyRoute, RequireSession, RouteEvents } from './meta';
import Notebooks from './notebooks/Notebooks';
import { NotebookRedirect, WorkspaceRedirect } from './url-compat';

export const loadWorkspaces = () =>
  import(/* webpackChunkName: "workspaces" */ './workspaces/Workspaces');
const Workspaces = lazyLoad(loadWorkspaces);
export const loadPlayground = () =>
  import(/* webpackChunkName: "playground" */ './playground/Playground');
const Playground = lazyLoad(loadPlayground);

const createRedirectToWorkspacesUrl = (searchParams: URLSearchParams) => {
  const isRedirectFromStripe = !!searchParams.get('fromStripe');
  const newSearchParams = new URLSearchParams(searchParams);
  if (isRedirectFromStripe) {
    newSearchParams.set('fromStripe', 'true');
  }
  const searchParamsString = Array.from(newSearchParams.entries())
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return (
    workspaces({}).$ + (searchParamsString ? `?${searchParamsString}` : '')
  );
};

export const App: FC = () => {
  const canUseDom = useCanUseDom();

  const [searchParams] = useSearchParams();
  const redirectToWorkspacesUrl = useMemo(
    () => createRedirectToWorkspacesUrl(searchParams),
    [searchParams]
  );
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={<Navigate replace to={redirectToWorkspacesUrl} />}
        />
        <Route
          path="/workspaces/:workspaceId/pads/*"
          element={<NotebookRedirect />}
        />
        <Route path="/workspaces/*" element={<WorkspaceRedirect />} />
        <Route
          path={`${workspaces.template}/*`}
          element={
            <RequireSession>
              <RouteEvents category="workspace">
                <LazyRoute>
                  <RequireOnboard>
                    <Workspaces />
                  </RequireOnboard>
                </LazyRoute>
              </RouteEvents>
            </RequireSession>
          }
        />
        <Route
          path={`${notebooks.template}/*`}
          element={
            <RequireOnboard>
              <Notebooks />
            </RequireOnboard>
          }
        />

        <Route
          path={playground.template}
          element={
            <RouteEvents category="playground">
              <LazyRoute>
                <Playground />
              </LazyRoute>
            </RouteEvents>
          }
        />

        <Route
          path={`${onboard.template}/*`}
          element={
            <RequireSession>
              <LazyRoute>
                <Onboard />
              </LazyRoute>
            </RequireSession>
          }
        />
        <Route path="*" element={<ErrorPage Heading="h1" wellKnown="404" />} />
      </Routes>
      {/* Feature flagging the feature flag switcher makes it unreacheable in
      production, even if you press the shortcut, unless you know how */}
      {canUseDom &&
        isFlagEnabled('FEATURE_FLAG_SWITCHER') &&
        createPortal(<FeatureFlagsSwitcher />, document.body)}
    </>
  );
};
