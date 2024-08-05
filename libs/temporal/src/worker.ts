import { Worker } from '@temporalio/worker';

export async function runWorker(source: string) {
  console.log('source ::: ', source);
  // Register Workflows and Activities with the Worker and connect to
  // the Temporal server.
  const worker = await Worker.create({
    workflowsPath: require.resolve(`./workflows/${source}`),
    activities: await import(`./activities/${source}`),
    namespace: 'integrations',
    taskQueue: `${source}-integration`,
  });

  // Start accepting tasks from the Task Queue.
  await worker.run();
}

// run().catch((err) => {
//   console.error(err);
//   process.exit(1);
// });
