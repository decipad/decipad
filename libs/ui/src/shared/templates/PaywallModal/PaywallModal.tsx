import { Modal } from '../../molecules';
import { ComponentProps, useMemo, useState } from 'react';
import { useStripePlans } from '@decipad/react-utils';
import * as Styled from './styles';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useRouteParams } from 'typesafe-routes/react-router';
import { workspaces } from '@decipad/routing';
import { SubscriptionPlansList } from './SubscriptionPlansList';
import { SubscriptionPayment } from './SubscriptionPayment';
import { AfterSubscriptionPayment } from './AfterSubscriptionPayment';
import { loadStripe } from '@stripe/stripe-js';
import { env } from '@decipad/utils';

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

  const filteredPlans = useMemo(() => {
    return hideFreePlan ? plans.filter((plan) => plan?.key !== 'free') : plans;
  }, [hideFreePlan, plans]);

  const [selectedPlan, setSelectedPlan] = useState(DEFAULT_SELECTED_PLAN);

  const paymentLink = useMemo(() => {
    return plans.find((plan) => plan?.key === selectedPlan)?.paymentLink;
  }, [plans, selectedPlan]);

  const canProceed = useMemo(() => {
    if (isCreatingNewWorkspace) {
      return selectedPlan !== undefined;
    }
    return (
      paymentLink && selectedPlan !== currentPlan && selectedPlan !== undefined
    );
  }, [paymentLink, selectedPlan, currentPlan, isCreatingNewWorkspace]);

  const [currentStage, setCurrentStage] = useState('choose-plan');

  let modalContent: JSX.Element;
  let paywallTitle: string;
  let billingButtonTitle: string;
  let backButtonTitle;
  let handleBillingButton: () => void;
  let handleBackButton: () => void;

  const selectPlanInfo = useMemo(() => {
    return plans.find((p) => p?.key === selectedPlan);
  }, [selectedPlan, plans]);

  const onConfirmPayment = (paymentStatus: string) => {
    if (paymentStatus === 'success') {
      setCurrentStage('confirm-payment');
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
          handleBackButton={() => setCurrentStage('choose-plan')}
          workspaceId={workspaceId}
        />
      ) : (
        <></>
      );
      paywallTitle = `Upgrade to ${selectPlanInfo?.title}`;
      billingButtonTitle = 'Confirm and Upgrade';
      backButtonTitle = 'Back';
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
      billingButtonTitle = 'Continue';
      handleBillingButton = onClose;
      handleBackButton = onClose;
      break;
    }
    default: {
      modalContent = <></>;
      paywallTitle = '';
      backButtonTitle = '';
      handleBillingButton = () => setCurrentStage('choose-plan');
      billingButtonTitle = '';
      handleBackButton = onClose;
    }
  }

  return (
    <Modal defaultOpen={true} onClose={onClose}>
      <Styled.PaywallContainer>
        <Styled.PaywallTitle>{paywallTitle}</Styled.PaywallTitle>
        {modalContent}
      </Styled.PaywallContainer>
    </Modal>
  );
};
