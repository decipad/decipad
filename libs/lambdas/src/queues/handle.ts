import { captureException, trace } from '@decipad/backend-trace';
import { APIGatewayProxyEventV2 } from 'aws-lambda';

type Handler = (payload: any) => Promise<void>;

type Event = APIGatewayProxyEventV2 & {
  Records: Array<{
    body: string;
  }>;
};

export default function queueHandler(userHandler: Handler) {
  return trace(async (event: Event) => {
    const results = await Promise.allSettled(
      event.Records.map(async (record) => {
        await userHandler(JSON.parse(record.body));
      })
    );
    for (const result of results) {
      if (result.status === 'rejected') {
        await captureException(result.reason);
      }
    }
    return { statusCode: 200 };
  });
}
