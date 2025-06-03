import { ToolInvocation } from '@ai-sdk/ui-utils';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

export const ShowKPITool = ({
  toolInvocation,
}: {
  toolInvocation: ToolInvocation;
}) => {
  const { toolCallId, args } = toolInvocation;

  useEffect(() => {
    console.log(args);
  }, [args]);

  const { data } = useQuery({
    queryKey: [
      'kpi',
      toolCallId,
      args.name,
      args.startDate,
      args.endDate,
      args.granularity,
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
        }),
      }).then((res) => res.json()),
  });

  if (data == null) {
    return <div>Loading...</div>;
  }

  if (data.error) {
    return <div>Error: {JSON.stringify(data, null, 2)}</div>;
  }

  return (
    <pre className="text-sm whitespace-pre-wrap bg-gray-100 p-2 rounded-md">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
};
