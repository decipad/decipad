import type { SubPlansFragment } from '@decipad/graphql-client';
import { useGetSubscriptionsPlansQuery } from '@decipad/graphql-client';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useMemo } from 'react';

/* istanbul ignore file */
type NotebookAvatarTrait = {
  user?: { id: string } | null;
  permission: string;
};

const MAX_NOTEBOOK_COLLABORATORS = 3;

export type UseStripePlansReturn = SubPlansFragment & {
  price: number;
  description: string;
};

export const useStripePlans = (): Array<UseStripePlansReturn> => {
  const [subscriptionPlans] = useGetSubscriptionsPlansQuery();

  const plans = useMemo(() => {
    return subscriptionPlans.data?.getSubscriptionsPlans ?? [];
  }, [subscriptionPlans]);

  // return only free + correct plan based on feature flag
  const availablePlans = useMemo(
    () =>
      plans.filter((plan) => {
        return (
          (isFlagEnabled('NEW_PAYMENTS')
            ? !plan?.isDefault
            : plan?.isDefault) || plan?.key === 'free'
        );
      }),
    [plans]
  );

  const linkedPlans = useMemo(() => {
    return availablePlans.map((plan) => {
      if (plan) {
        return {
          ...plan,
          price: plan.price ?? 0,
          // special case for free plan (should I put this here?)
          description: plan.description ?? '',
        };
      }
      return null;
    });
  }, [availablePlans]);

  const sortedPlans = useMemo(() => {
    const mapping = [
      {
        id: '1',
        key: 'free',
        title: 'Free',
        price: 0,
        description:
          '{"title":"For data enthusiasts,\\nCreate dynamic models to share.","items":["Only 1 editor","Up to 3 readers","No private publishing","AI assistant: 500 one-off credits","File uploads (CSV, media files): 10 MB","Googl Sheets & Notion Integrations"]}',
      },
      {
        id: '2',
        key: 'pro',
        title: 'Pro',
        price: 1500,
        description:
          '{"title":"Ideal for individuals and small teams,\\nPublish Controls & extra AI credits.","items":["Up to 3 editors","Up to 5 readers","Full publish controls","AI assistant: 500 monthly credits","File uploads (CSV, media files): 50 MB","File uploads (CSV, media files): 50 MB","Lead capturing"]}',
      },
      {
        id: '3',
        key: 'personal',
        title: 'Plus',
        price: 2000,
        description:
          '{"title":"Ideal for individuals and small teams,\\nPublish Controls & extra AI credits.","items":["Up to 3 editors","Up to 5 readers","Full publish controls","AI assistant: 500 monthly credits","File uploads (CSV, media files): 50 MB","Lead capturing"]}',
      },
      {
        id: '4',
        key: 'team',
        title: 'Business',
        price: 3500,
        description:
          '{"title":"Ideal for companies,\\nCollect Leads & Schedule Integrations.","items":["Up to 5 editors","Unlimited readers","Export CSV Data","AI assistant: 2,000 monthly credits","File uploads (CSV, media files): 200 MB","Priority support via Slack/Discord"]}',
      },
    ];
    return linkedPlans
      .map((plan) => {
        const foundPlan = mapping.find(
          (mappedPlan) => mappedPlan?.key === plan?.key
        );
        if (foundPlan) {
          return {
            ...plan!,
            description: foundPlan.description ?? plan?.description,
            price: foundPlan.price ?? plan?.price,
            title: foundPlan.title ?? plan?.title,
          };
        }
        return plan!;
      })
      .sort((a, b) => (a?.price ?? 0) - (b?.price ?? 0))
      .filter((plan): plan is UseStripePlansReturn => plan != null);
  }, [linkedPlans]);

  return sortedPlans;
};

export const useStripeCollaborationRules = (
  usersWithAccess: NotebookAvatarTrait[] = [],
  usersFromTeam: NotebookAvatarTrait[] = []
) => {
  const teamExcludingAdmins = usersFromTeam.filter(
    (member) => member.permission !== 'ADMIN'
  );

  if (isFlagEnabled('NEW_PAYMENTS')) {
    return {
      canInvite: true,
      canRemove: true,
    };
  }

  if (teamExcludingAdmins.length > 0) {
    return {
      canInvite: true,
      canRemove: true,
    };
  }

  if (usersWithAccess.length >= MAX_NOTEBOOK_COLLABORATORS) {
    return {
      canInvite: false,
      canRemove: true,
    };
  }

  return {
    canInvite: true,
    canRemove: true,
  };
};
