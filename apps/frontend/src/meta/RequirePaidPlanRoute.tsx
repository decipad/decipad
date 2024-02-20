import { useRouteParams, workspaces } from '@decipad/routing';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

type RequirePaidPlanRouteProps = {
  isPaidPlan: boolean;
  children: React.ReactNode;
};

export const RequirePaidPlanRoute: React.FC<RequirePaidPlanRouteProps> = ({
  isPaidPlan,
  children,
}) => {
  const navigate = useNavigate();
  const { workspaceId } = useRouteParams(workspaces({}).workspace);
  const currentWorkspaceRoute = workspaces({}).workspace({
    workspaceId,
  });

  useEffect(() => {
    if (!isPaidPlan) {
      navigate(currentWorkspaceRoute.upgrade({}).$);
    }
  }, [isPaidPlan, navigate, currentWorkspaceRoute]);

  return <>{children}</>;
};
