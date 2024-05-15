import { useResourceUsage } from '@decipad/react-contexts';
import { UpgradePlanWarningTooltip } from '@decipad/ui';
import type { FC, ReactNode } from 'react';

type UpgradeWarningTooltipProps = {
  fallback: ReactNode;
};

type UpgradeWarningProps = UpgradeWarningTooltipProps & {
  type: 'queries';
};

const UpgradeQueryWarningTooltip: FC<UpgradeWarningTooltipProps> = ({
  fallback,
}) => {
  const { queries, queriesQuotaLimit, hasReachedQueryLimit, isNearQueryLimit } =
    useResourceUsage();

  if (hasReachedQueryLimit) {
    return (
      <UpgradePlanWarningTooltip
        featureCustomText="Unlock Refresh Data"
        quotaLimit={queries}
        maxQueryExecution
        showUpgradeProButton
      />
    );
  }

  if (isNearQueryLimit) {
    return (
      <UpgradePlanWarningTooltip
        featureCustomText="Unlock Refresh Data"
        quotaLimit={queriesQuotaLimit}
        showQueryQuotaLimit
      />
    );
  }

  return <>{fallback}</>;
};

export const UpgradeWarningTooltip: FC<UpgradeWarningProps> = ({
  type,
  ...rest
}) => {
  if (type === 'queries') {
    return <UpgradeQueryWarningTooltip {...rest} />;
  }

  return null;
};
