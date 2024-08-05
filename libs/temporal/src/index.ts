import { runWorker } from './worker';

export class TemporalWorker {
  constructor(integration: string) {
    runWorker(integration).then((err) => {
      console.error('Error: ', err);
      //  process.exit(1);
    });
  }
}
