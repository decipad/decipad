import { workspaces } from '@decipad/routing';
import { css } from '@emotion/react';
import { useNavigate } from 'react-router-dom';
import { cssVar, p13Regular, p14Medium } from '../../primitives';
import { Button } from '../Button/Button';

interface UpgradePlanWarningTooltipProps {
  readonly quotaLimit?: number;
  readonly workspaceId?: string;
  readonly maxQueryExecution?: boolean;
  readonly showQueryQuotaLimit?: boolean;
  readonly featureCustomText?: string;
}
export const UpgradePlanWarningTooltip = ({
  quotaLimit,
  workspaceId,
  maxQueryExecution = false,
  showQueryQuotaLimit = false,
  featureCustomText = '',
}: UpgradePlanWarningTooltipProps): ReturnType<React.FC> => {
  const navigate = useNavigate();

  return (
    <>
      {maxQueryExecution && (
        <>
          <p>
            You have used all of your {quotaLimit} credits.{<br />}
          </p>
          <p css={tooltipTitle}>{featureCustomText}</p>
        </>
      )}
      {showQueryQuotaLimit && (
        <>
          <p css={p14Medium}>
            You are about to reach the limit of {quotaLimit} credits.{<br />}
            {featureCustomText}
          </p>
          <p css={p13Regular}>{featureCustomText}</p>
        </>
      )}
      <div>
        <Button
          type="primaryBrand"
          size="extraExtraSlim"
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
    </>
  );
};

const tooltipTitle = css({
  fontSize: '13px',
});
