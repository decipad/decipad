import { isFlagEnabled } from '@decipad/feature-flags';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import React, { FC, useState } from 'react';
import * as Styled from './styles';
import { Button, Link } from '../../atoms';
import { useNavigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { Loading } from 'libs/ui/src/icons/Loading/Loading';
import { Check } from '../../../icons';

interface SubscriptionPlansListProps {
  plans: (SubscriptionPlan | null)[];
  isCreatingNewWorkspace: boolean;
  hasFreeWorkspaceSlot: boolean;
  currentPlan?: string;
  selectedPlan?: string;
  workspaceId: string;
  setSelectedPlan: (value: string) => void;
  canProceed?: boolean | null | '';
  handleBillingButton: () => void;
  handleBackButton: () => void;
  bigModal: boolean;
}

interface SubscriptionPlan {
  id: string;
  key: string;
  title?: string | null;
  price: number;
  currency?: string | null;
  description?: string | null;
}

const formatPrice = (price: number, currency: string = 'usd') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(price / 100);
};

export const SubscriptionPlansList: FC<SubscriptionPlansListProps> = ({
  plans,
  selectedPlan,
  setSelectedPlan,
  currentPlan,
  isCreatingNewWorkspace,
  hasFreeWorkspaceSlot,
  canProceed,
  handleBillingButton,
  handleBackButton,
  workspaceId,
  bigModal,
}) => {
  const navigate = useNavigate();

  const [isStripeInfoLoading, setStripeInfoLoading] = useState(false);
  const [billingButtonTitle, setBillingButtonTitle] = useState(
    'Continue to billing'
  );

  return (
    <>
      <ToggleGroup.Root
        type="single"
        orientation="vertical"
        value={selectedPlan}
        onValueChange={(value: string) => {
          if (value) setSelectedPlan(value);
        }}
        asChild
      >
        <Styled.PlanContainer bigModal={bigModal}>
          {plans.map((plan, index) => {
            const previousPlanTitle =
              index > 0 ? plans[index - 1]?.title ?? '' : '';
            const parsedDescription = plan?.description
              ? JSON.parse(plan.description)
              : null;
            return plan ? (
              <ToggleGroup.Item
                key={plan?.id}
                value={plan?.key}
                disabled={!isCreatingNewWorkspace && plan.key === currentPlan}
                asChild
                data-testid={`paywall_plan_item_${plan?.key}`}
              >
                <Styled.PlanItem bigModal={bigModal}>
                  <Styled.PlanTitle bigModal={bigModal}>
                    {!bigModal &&
                      (isCreatingNewWorkspace || plan.key !== currentPlan) && (
                        <Styled.PlanRadio />
                      )}
                    {plan.title}
                    {!isCreatingNewWorkspace && plan.key === currentPlan && (
                      <Styled.PlanBadge>CURRENT PLAN</Styled.PlanBadge>
                    )}
                    {isCreatingNewWorkspace &&
                      hasFreeWorkspaceSlot &&
                      plan.key === 'free' && (
                        <Styled.PlanBadge>
                          1 FREE WORKSPACE AVAILABLE
                        </Styled.PlanBadge>
                      )}
                  </Styled.PlanTitle>
                  <Styled.PlanPrice bigModal={bigModal}>
                    {formatPrice(plan.price, plan.currency ?? 'usd')}
                    <Styled.PlanPriceSuffix>
                      {plan.key === 'free'
                        ? ' forever'
                        : ` per editor/${bigModal ? 'month' : 'mo'}`}
                    </Styled.PlanPriceSuffix>
                  </Styled.PlanPrice>
                  <Styled.PlanDescription bigModal={bigModal}>
                    {parsedDescription?.title
                      ?.split('\n')
                      .map((line: string, indexDescription: number) => (
                        <React.Fragment key={indexDescription}>
                          {line}
                          <br />
                        </React.Fragment>
                      ))}
                  </Styled.PlanDescription>
                  <span>
                    {bigModal && (
                      <>
                        <Styled.PlanIncludeTitle>
                          {plan.key === 'free'
                            ? `What's included:`
                            : `Everything on ${previousPlanTitle}, and`}
                        </Styled.PlanIncludeTitle>
                        <ul>
                          {parsedDescription?.items.map((item: string) => (
                            <Styled.PlanIncluded>
                              <Check /> {item}
                            </Styled.PlanIncluded>
                          ))}
                        </ul>
                      </>
                    )}
                  </span>
                </Styled.PlanItem>
              </ToggleGroup.Item>
            ) : null;
          })}
        </Styled.PlanContainer>
      </ToggleGroup.Root>
      {isFlagEnabled('NEW_PAYMENTS') && (
        <Styled.FakePlanItem>
          <Styled.PlanTitle bigModal={bigModal}>
            {'Enterprise'}
          </Styled.PlanTitle>
          <Styled.PlanDescription bigModal={bigModal}>
            <p>A custom plan tailored to your needs.</p>
            <Link href="mailto:info@decipad.com" color="plain">
              Schedule a call
            </Link>{' '}
            to learn more.
          </Styled.PlanDescription>
        </Styled.FakePlanItem>
      )}
      <Styled.PaywallText>
        Compare plan details on our{' '}
        <Link color="plain" href="https://www.decipad.com/pricing">
          pricing page
        </Link>
        .
      </Styled.PaywallText>
      <Styled.ButtonContainer>
        <Button
          type="primaryBrand"
          disabled={!canProceed || isStripeInfoLoading}
          testId="paywall_upgrade_pro"
          onClick={() => {
            if (selectedPlan === 'free') {
              navigate(
                workspaces({}).workspace({ workspaceId }).createNew({}).$
              );
            } else {
              setStripeInfoLoading(true);
              setBillingButtonTitle('Loading info');
              handleBillingButton();
            }
          }}
        >
          {billingButtonTitle}
          {isStripeInfoLoading && (
            <Loading width="16px" style={{ marginLeft: '6px' }} />
          )}
        </Button>
      </Styled.ButtonContainer>
    </>
  );
};
