import { captureException, trace } from '@decipad/backend-trace';

type RecordHandler<T> = (payload: T) => Promise<void>;

type EventWithRecord = {
  Records?: Array<{
    body: string;
  }>;
};

export default function queueHandler<TRecord>(
  userHandler: RecordHandler<TRecord>
) {
  return trace(async (event) => {
    const results = await Promise.allSettled(
      (event as unknown as EventWithRecord).Records?.map(async (record) => {
        await userHandler(JSON.parse(record.body) as TRecord);
      }) ?? []
    );
    for (const result of results) {
      if (result.status === 'rejected') {
        captureException(result.reason);
      }
    }
    return { statusCode: 200 };
  });
}
