import { captureException, trace } from '@decipad/backend-trace';
import pSeries from 'p-series';

type Handler = (payload: any) => Promise<void>;

type Event = {
  Records?: Array<{
    body: string;
  }>;
};

const MAX_ELAPSED = 50_000;

export default function queueHandler(userHandler: Handler, name = 'unknown') {
  const start = Date.now();
  return trace(async (event: Event) => {
    let timedout = false;
    await pSeries(
      (event.Records ?? []).map((record) => async () => {
        const elapsed = Date.now() - start;
        // we should't care too much that queue handlers didn't fully execute
        if (elapsed < MAX_ELAPSED) {
          await userHandler(JSON.parse(record.body)).catch((err) => {
            console.error(err);
            captureException(err);
          });
        } else {
          timedout = true;
          console.log('dropped queue record because timeout');
        }
      })
    );
    if (timedout) {
      await captureException(
        new Error(`${name}: dropped some queue records because of timeout`)
      );
    }
    return { statusCode: 200 };
  });
}
