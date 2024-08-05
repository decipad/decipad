// import { Worker } from '@temporalio/worker';
// import * as activities from './activities';
// import { namespace, taskQueueName } from './shared';

export async function runWorker(workflow: string) {
  // Register Workflows and Activities with the Worker and connect to
  // the Temporal server.
  // const worker = await Worker.create({
  //   workflowsPath: require.resolve('./workflows'),
  //   activities: {},
  //   namespace: '',
  //   taskQueue: '', //taskQueueName,
  // });

  // Start accepting tasks from the Task Queue.
  //await worker.run();

  console.log('workflow: ', workflow);
  return Promise.resolve({ hello: 'world' });
}

// run().catch((err) => {
//   console.error(err);
//   process.exit(1);
// });
