import { getAnalytics } from '@decipad/client-events';
import {
  SubPlansFragment,
  GetWorkspacesWithoutNotebooksQuery,
  GetWorkspaceByIdQuery,
  GetWorkspacesWithoutNotebooksQueryVariables,
  GetWorkspacesWithNotebooksDocument,
  GetWorkspaceByIdQueryVariables,
  GetWorkspaceByIdDocument,
} from '@decipad/graphql-client';
import { useAiUsage } from '@decipad/react-contexts';
import { workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import { useNavigate } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { useClient } from 'urql';

interface AfterConfirmPaymentProps {
  workspaceId: string;
  selectPlanInfo: SubPlansFragment;
}

interface PaymentAnalyticsProps {
  workspaceId: string;
  planName: string;
  planKey: string;
  paymentStatus: string;
}

function getLatestWorkspace<T extends { id: string; createdAt?: string }>(
  objects: Array<T>
): string {
  let latest = '';
  let latestData = 0;

  for (const workspace of objects) {
    if (workspace.createdAt == null || workspace.createdAt === '') {
      continue;
    }

    const unixTime = new Date(workspace.createdAt).getTime();

    if (unixTime > latestData) {
      latestData = unixTime;
      latest = workspace.id;
    }
  }

  return latest;
}

export function useOnConfirmPayment({
  workspaceId,
  selectPlanInfo,
}: AfterConfirmPaymentProps) {
  const params = useRouteParams(
    workspaces({}).workspace({ workspaceId }).upgrade
  );
  const isCreatingNewWorkspace = !!params.newWorkspace;

  const { tokensQuotaLimit, increaseQuotaLimit } = useAiUsage();
  const toast = useToast();
  const client = useClient();

  const navigate = useNavigate();

  const aiCreditsPlan = selectPlanInfo.credits ?? 0;

  // if (paymentStatus === 'success') {
  //   if ((tokensQuotaLimit || 0) < aiCreditsPlan) {
  //     increaseQuotaLimit(aiCreditsPlan);
  //   }

  //   if (isCreatingNewWorkspace) {
  //     toast.success(`New workspace created with ${selectPlanInfo.title} plan`);

  //     const wsId = getLatestWorkspace(
  //       (data as GetWorkspacesWithoutNotebooksQuery)?.workspaces ?? []
  //     );

  //     navigate(workspaces({}).workspace({ workspaceId: wsId }).$);
  //   } else {
  //     toast.success(`Workspace upgraded to ${selectPlanInfo.title} plan`);
  //   }
  // }
  return function useOnConfirmPayment(paymentStatus: string) {
    if (paymentStatus === 'success') {
      setTimeout(() => {
        if (isCreatingNewWorkspace) {
          client
            .query<
              GetWorkspacesWithoutNotebooksQuery,
              GetWorkspacesWithoutNotebooksQueryVariables
            >(
              GetWorkspacesWithNotebooksDocument,
              {},
              { requestPolicy: 'network-only' }
            )
            .toPromise()
            .then((res) => {
              if ((tokensQuotaLimit || 0) < aiCreditsPlan) {
                increaseQuotaLimit(aiCreditsPlan);
              }
              toast.success(
                `New workspace created with ${selectPlanInfo.title} plan`
              );

              const wsId = getLatestWorkspace(res.data?.workspaces ?? []);

              navigate(workspaces({}).workspace({ workspaceId: wsId }).$);
            });

          return;
        }

        client
          .query<GetWorkspaceByIdQuery, GetWorkspaceByIdQueryVariables>(
            GetWorkspaceByIdDocument,
            { workspaceId },
            { requestPolicy: 'network-only' }
          )
          .toPromise()
          .then(() => {
            if ((tokensQuotaLimit || 0) < aiCreditsPlan) {
              increaseQuotaLimit(aiCreditsPlan);
            }
            toast.success(`Workspace upgraded to ${selectPlanInfo.title} plan`);
          });
      }, 2000);
    }

    trackAnalytics({
      workspaceId,
      planKey: selectPlanInfo.key,
      planName: selectPlanInfo.title || '',
      paymentStatus,
    });
  };
}

const trackAnalytics = ({
  workspaceId,
  planName,
  planKey,
  paymentStatus,
}: PaymentAnalyticsProps) => {
  const analytics = getAnalytics();

  if (!analytics) {
    return;
  }

  if (paymentStatus === 'success') {
    analytics.track('Purchase', {
      category: 'Subscription',
      subCategory: 'Plan',
      resource: {
        type: 'workspace',
        id: workspaceId,
      },
      plan: planName,
    });
  } else {
    analytics.track('Purchase', {
      category: 'Subscription',
      subCategory: 'Plan',
      resource: {
        type: 'workspace',
        id: workspaceId,
      },
      plan: planName,
      error: {
        code: 'Stripe checkout error',
        message: `Check error message on Stripe dashboard for plan: ${planKey}`,
      },
    });
  }
};
