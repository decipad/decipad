import { Modal } from '../../molecules';
import { ComponentProps, useMemo, useState } from 'react';
import { Button } from '../../atoms';
import { useStripePlans } from '@decipad/react-utils';
import * as Styled from './styles';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useRouteParams } from 'typesafe-routes/react-router';
import { workspaces } from '@decipad/routing';
import { SubscriptionPlansList } from './SubscriptionPlansList';
import { SubscriptionPayment } from './SubscriptionPayment';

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
        />
      );
      handleBillingButton = () => setCurrentStage('make-payment');
      paywallTitle = 'Choose a Plan';
      backButtonTitle = 'Cancel';
      billingButtonTitle = 'Continue to billing';
      handleBackButton = onClose;
      break;
    }
    case 'make-payment': {
      modalContent = <SubscriptionPayment selectedPlan={selectPlanInfo} />;
      paywallTitle = `Upgrade to ${selectPlanInfo?.title}`;
      billingButtonTitle = 'Confirm and Upgrade';
      backButtonTitle = 'Back';
      handleBillingButton = () => {};
      handleBackButton = () => setCurrentStage('choose-plan');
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
        <Styled.ButtonContainer>
          {paymentLink ? (
            <Button
              type="primaryBrand"
              disabled={!canProceed}
              // href={paymentLink}
              sameTab={true} // change this to false if you want to work on payments locally
              testId="paywall_upgrade_pro"
              onClick={handleBillingButton}
            >
              {billingButtonTitle}
            </Button>
          ) : (
            // if there's no payment link, we assume it is a free plan
            <Button
              type="primaryBrand"
              disabled={!canProceed}
              testId="paywall_create_workspace"
              href={workspaces({}).workspace({ workspaceId }).createNew({}).$}
            >
              Create free workspace
            </Button>
          )}
          <Button type="secondary" onClick={handleBackButton}>
            {backButtonTitle}
          </Button>
        </Styled.ButtonContainer>
      </Styled.PaywallContainer>
    </Modal>
  );
};
