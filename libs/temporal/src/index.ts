import { runWorker } from './worker';

export class TemporalWorker {
  constructor(integration: string) {
    runWorker(integration).then((result) => {
      console.error('Result: ', result);
    });
  }
}
