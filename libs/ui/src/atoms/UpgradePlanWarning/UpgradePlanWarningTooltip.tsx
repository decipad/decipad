import { css } from '@emotion/react';
import { workspaces } from '@decipad/routing';
import { useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { cssVar, p13Medium } from '../../primitives';
import { Tooltip } from '../Tooltip/Tooltip';

interface UpgradePlanWarningTooltipProps {
  readonly quotaLimit: number;
  readonly workspaceId: string;
  readonly maxQueryExecution?: boolean;
  readonly showQueryQuotaLimit?: boolean;
  readonly featureCustomText?: string;
  readonly triggerElement: ReactNode;
  readonly openTooltip: boolean;
}
export const UpgradePlanWarningTooltip = ({
  quotaLimit,
  workspaceId,
  maxQueryExecution = false,
  showQueryQuotaLimit = false,
  featureCustomText = '',
  triggerElement,
  openTooltip,
}: UpgradePlanWarningTooltipProps): ReturnType<React.FC> => {
  const navigate = useNavigate();

  return (
    <Tooltip trigger={triggerElement} side="top" open={openTooltip}>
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

const upgradeProStyles = css({
  ...p13Medium,
  backgroundColor: cssVar('errorBlockAnnotationWarning'),
  padding: '12px 16px',
  display: 'flex',
  width: '100%',
  gap: '20px',
  justifyContent: 'space-between',
});
