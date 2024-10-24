import {
  useGetNotebookByIdQuery,
  useUnsafePlanMutation,
} from '@decipad/graphql-client';
import { useNotebookRoute } from '@decipad/routing';
import * as Popover from '@radix-ui/react-popover';
import { Toggle } from '../../../shared';
import * as Styled from '../styles';

// Update this if Stripe plans change
const subscriptionPlansNames = [
  { key: 'free', name: 'Free' },
  { key: 'pro', name: 'Pro (legacy)' },
  { key: 'personal', name: 'Plus' },
  { key: 'team', name: 'Business' },
  { key: 'none', name: 'None' },
];

export const Plans = () => {
  const [, unsafePlan] = useUnsafePlanMutation();
  const { notebookId } = useNotebookRoute();
  const [{ data, fetching, error }] = useGetNotebookByIdQuery({
    variables: { id: notebookId },
  });

  if (fetching) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  const workspace = data?.getPadById?.workspace;
  const planType = workspace?.plan ?? 'none';
  const workspaceId = workspace?.id;

  if (!workspaceId) return <div>No workspace found</div>;

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Styled.Trigger>Plans</Styled.Trigger>
      </Popover.Trigger>
      <Popover.Content asChild align="end" sideOffset={16}>
        <Styled.Wrapper>
          {subscriptionPlansNames.map((plan) => (
            <Styled.ToggleLabel key={plan.key}>
              <Toggle
                variant="checkbox"
                active={
                  (plan.key === 'none' && planType === 'none') ||
                  plan.key === planType
                }
                ariaRoleDescription={`Toggle ${plan.name}`}
                onChange={(value) => {
                  if (!value) return;
                  unsafePlan({
                    workspaceId,
                    plan: plan.key === 'none' ? null : (plan.key as any),
                  });
                }}
              />
              {plan.name}
            </Styled.ToggleLabel>
          ))}
        </Styled.Wrapper>
      </Popover.Content>
    </Popover.Root>
  );
};
