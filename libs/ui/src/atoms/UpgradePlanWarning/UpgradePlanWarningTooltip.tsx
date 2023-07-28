import { workspaces } from '@decipad/routing';
import { useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Tooltip } from '../Tooltip/Tooltip';

interface UpgradePlanWarningTooltipProps {
  readonly quotaLimit?: number;
  readonly workspaceId?: string;
  readonly maxQueryExecution?: boolean;
  readonly showQueryQuotaLimit?: boolean;
  readonly featureCustomText?: string;
  readonly triggerElement: ReactNode;
}
export const UpgradePlanWarningTooltip = ({
  quotaLimit,
  workspaceId,
  maxQueryExecution = false,
  showQueryQuotaLimit = false,
  featureCustomText = '',
  triggerElement,
}: UpgradePlanWarningTooltipProps): ReturnType<React.FC> => {
  const navigate = useNavigate();

  return (
    <Tooltip trigger={triggerElement} side="top">
      {maxQueryExecution && (
        <p>
          You have used all of your {quotaLimit} credits.{<br />}
          {featureCustomText}
        </p>
      )}
      {showQueryQuotaLimit && (
        <p>
          You are about to reach the limit of {quotaLimit} credits.{<br />}
          {featureCustomText}
        </p>
      )}
      <div>
        <Button
          type="primaryBrand"
          size="extraSlim"
          onClick={() => {
            if (workspaceId) {
              navigate(
                workspaces({})
                  .workspace({
                    workspaceId,
                  })
                  .members({}).$,
                { replace: true }
              );
            }
          }}
          sameTab={true} // change this to false if you want to work on payments locally
          testId="integration_upgrade_pro"
        >
          Upgrade to Pro
        </Button>
      </div>
    </Tooltip>
  );
};
