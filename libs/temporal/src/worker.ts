const runWorker = async (connectionSource: string) => {
  console.log('source ::: ', connectionSource);
};

export class TemporalWorker {
  constructor(integration: string) {
    runWorker(integration).then((result) => {
      console.error('Result: ', result);
    });
  }
}
