import { Modal } from '../../molecules';
import { ComponentProps, Suspense, useMemo, useState } from 'react';
import { useStripePlans } from '@decipad/react-utils';
import * as Styled from './styles';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useRouteParams } from 'typesafe-routes/react-router';
import { workspaces } from '@decipad/routing';
import { getAnalytics } from '@decipad/client-events';
import { useCurrentWorkspaceStore, useAiUsage } from '@decipad/react-contexts';
import { SubscriptionPlansList } from './SubscriptionPlansList';
import { SubscriptionPayment } from './SubscriptionPayment';
import { AfterSubscriptionPayment } from './AfterSubscriptionPayment';
import { SubscriptionPaymentFallback } from './SubscriptionPaymentFallback';

type PaywallModalProps = Omit<ComponentProps<typeof Modal>, 'children'> & {
  workspaceId: string;
  userId: string;
  hasFreeWorkspaceSlot: boolean;
  currentPlan?: string;
  onClose: () => void;
};

const DEFAULT_SELECTED_PLAN = isFlagEnabled('NEW_PAYMENTS')
  ? 'personal'
  : 'pro';

export const PaywallModal: React.FC<PaywallModalProps> = ({
  onClose,
  workspaceId,
  userId,
  hasFreeWorkspaceSlot,
  currentPlan,
}) => {
  const params = useRouteParams(
    workspaces({}).workspace({ workspaceId }).upgrade
  );
  const isCreatingNewWorkspace = !!params.newWorkspace;

  const hideFreePlan = !hasFreeWorkspaceSlot && isCreatingNewWorkspace;

  const plans = useStripePlans(isCreatingNewWorkspace ? userId : workspaceId);

  const analytics = getAnalytics();
  const { setCurrentWorkspaceInfo, workspaceInfo } = useCurrentWorkspaceStore();
  const { tokensQuotaLimit, increaseQuotaLimit } = useAiUsage();

  const filteredPlans = useMemo(() => {
    return hideFreePlan ? plans.filter((plan) => plan?.key !== 'free') : plans;
  }, [hideFreePlan, plans]);

  const [selectedPlan, setSelectedPlan] = useState(DEFAULT_SELECTED_PLAN);

  const canProceed = useMemo(() => {
    if (isCreatingNewWorkspace) {
      return selectedPlan !== undefined;
    }
    return selectedPlan !== currentPlan && selectedPlan !== undefined;
  }, [selectedPlan, currentPlan, isCreatingNewWorkspace]);

  const [currentStage, setCurrentStage] = useState('choose-plan');

  let modalContent: JSX.Element;
  let paywallTitle: string;

  const selectPlanInfo = useMemo(() => {
    return plans.find((p) => p?.key === selectedPlan);
  }, [selectedPlan, plans]);

  const onConfirmPayment = (paymentStatus: string) => {
    const aiCreditsPlan = Number(selectPlanInfo?.credits) || 0;
    if (paymentStatus === 'success') {
      setCurrentStage('confirm-payment');
      setCurrentWorkspaceInfo({
        ...workspaceInfo,
        isPremium: true,
        quotaLimit: Number(selectPlanInfo?.queries),
        plan: selectPlanInfo?.key,
        planName: selectPlanInfo?.title || undefined,
      });

      if ((tokensQuotaLimit || 0) < aiCreditsPlan) {
        increaseQuotaLimit(aiCreditsPlan);
      }
      if (analytics) {
        analytics.track('Purchase', {
          category: 'Subscription',
          subCategory: 'Plan',
          resource: {
            type: 'workspace',
            id: workspaceId,
          },
          plan: selectPlanInfo?.title,
        });
      }
    } else if (analytics) {
      analytics.track('Purchase', {
        category: 'Subscription',
        subCategory: 'Plan',
        resource: {
          type: 'workspace',
          id: workspaceId,
        },
        plan: selectPlanInfo?.title,
        error: {
          code: 'Stripe checkout error',
          message: `Check error message on Stripe dashboard for plan: ${selectPlanInfo?.key}`,
        },
      });
    }
  };

  switch (currentStage) {
    case 'choose-plan': {
      modalContent = (
        <SubscriptionPlansList
          plans={filteredPlans}
          isCreatingNewWorkspace={isCreatingNewWorkspace}
          hasFreeWorkspaceSlot={hasFreeWorkspaceSlot}
          setSelectedPlan={setSelectedPlan}
          selectedPlan={selectedPlan}
          currentPlan={currentPlan}
          handleBillingButton={() => setCurrentStage('make-payment')}
          handleBackButton={onClose}
          canProceed={canProceed}
          workspaceId={workspaceId}
        />
      );
      paywallTitle = 'Choose a Plan';
      break;
    }
    case 'make-payment': {
      modalContent = selectPlanInfo ? (
        <SubscriptionPayment
          selectedPlan={selectPlanInfo}
          handlePaymentButton={onConfirmPayment}
          workspaceId={workspaceId}
        />
      ) : (
        <></>
      );
      paywallTitle = `Upgrade to ${selectPlanInfo?.title}`;
      break;
    }
    case 'confirm-payment': {
      modalContent = selectPlanInfo ? (
        <AfterSubscriptionPayment
          currentPlan={selectPlanInfo}
          handleContinueButton={onClose}
        />
      ) : (
        <></>
      );
      paywallTitle = `Welcome to ${selectPlanInfo?.title}!`;
      break;
    }
    default: {
      modalContent = <></>;
      paywallTitle = '';
    }
  }

  return (
    <Modal defaultOpen={true} onClose={onClose} title={paywallTitle}>
      <Suspense fallback={<SubscriptionPaymentFallback />}>
        <Styled.PaywallContainer>{modalContent}</Styled.PaywallContainer>
      </Suspense>
    </Modal>
  );
};
