import { useResourceUsage } from '@decipad/react-contexts';
import { UpgradePlanWarning, UpgradePlanWarningTooltip } from '@decipad/ui';
import type { FC, ReactNode } from 'react';

type VariantUpgradeTypes =
  | {
      variant: 'tooltip';
    }
  | {
      variant: 'block';
      workspaceId: string;
    };

type UpgradeWarningTooltipProps =
  | {
      fallback?: ReactNode;
    } & VariantUpgradeTypes;

type UpgradeWarningProps = UpgradeWarningTooltipProps & {
  type: 'queries';
};

const UpgradeQueryWarningTooltip: FC<UpgradeWarningTooltipProps> = (props) => {
  const { queriesQuotaLimit, hasReachedQueryLimit, isNearQueryLimit } =
    useResourceUsage();

  if (hasReachedQueryLimit) {
    if (props.variant === 'tooltip') {
      return (
        <UpgradePlanWarningTooltip
          featureCustomText="Unlock Refresh Data"
          quotaLimit={queriesQuotaLimit}
          maxQueryExecution
          showUpgradeProButton
        />
      );
    }

    return (
      <UpgradePlanWarning
        workspaceId={props.workspaceId}
        quotaLimit={queriesQuotaLimit}
        maxQueryExecution
      />
    );
  }

  if (isNearQueryLimit) {
    if (props.variant === 'tooltip') {
      return (
        <UpgradePlanWarningTooltip
          featureCustomText="Unlock Refresh Data"
          quotaLimit={queriesQuotaLimit}
          showQueryQuotaLimit
        />
      );
    }

    return (
      <UpgradePlanWarning
        workspaceId={props.workspaceId}
        quotaLimit={queriesQuotaLimit}
        showQueryQuotaLimit
      />
    );
  }

  if (props.fallback == null) {
    return null;
  }

  return <>{props.fallback}</>;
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

export const UpgradeWarningBlock: FC<UpgradeWarningProps> = ({
  type,
  ...rest
}) => {
  if (type === 'queries') {
    return <UpgradeQueryWarningTooltip {...rest} />;
  }

  return null;
};
