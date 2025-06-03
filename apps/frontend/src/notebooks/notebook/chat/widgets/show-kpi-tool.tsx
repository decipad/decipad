import { ToolInvocation } from '@ai-sdk/ui-utils';
import { useQuery } from '@tanstack/react-query';
import { useNotebookRoute } from '@decipad/routing';
import { useGetNotebookMetaQuery } from 'libs/graphql-client/src/generated';
import { KPI } from '../KPI';

export const ShowKPITool = ({
  toolInvocation,
}: {
  toolInvocation: ToolInvocation;
}) => {
  const { toolCallId, args } = toolInvocation;
  const { notebookId } = useNotebookRoute();
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  // get workspace id
  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;

  const { data } = useQuery({
    queryKey: [
      'kpi',
      toolCallId,
      args.name,
      args.startDate,
      args.endDate,
      args.granularity,
      workspaceId,
    ],
    queryFn: () =>
      fetch('/api/ai/kpi/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: args.name,
          startDate: args.startDate,
          endDate: args.endDate,
          granularity: args.granularity,
          workspaceId,
        }),
      }).then((res) => res.json()),
  });

  if (data == null) {
    return <div>Loading...</div>;
  }

  if (data.error) {
    return <div>Error: {JSON.stringify(data, null, 2)}</div>;
  }

  return <KPI result={data.result} />;
};
