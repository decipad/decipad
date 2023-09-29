#!/usr/bin/env node
/* eslint-disable no-console */
const { createTrainingData } = require('./createTrainingData');
const { createFinetuningJob } = require('./job');
const { uploadFineTuneFile } = require('./upload');

const ALL_COMMANDS = 'create upload job';

(async () => {
  let command = process.argv[2];
  if (!command) {
    command = ALL_COMMANDS;
  }
  const commands = new Set(
    command
      .split(' ')
      .map((s) => s.trim())
      .map((s) => s.toLowerCase())
  );
  let fileId;

  if (commands.has('create')) {
    console.log('=> Creating training data...');
    await createTrainingData();
  }

  if (commands.has('upload')) {
    console.log('=> Uploading training data...');
    fileId = (await uploadFineTuneFile()).id;
    console.log('uploaded file with id ', fileId);
  } else {
    // eslint-disable-next-line prefer-destructuring
    fileId = process.argv[3];
  }

  if (commands.has('job')) {
    console.log('=> Going to create finetuning job from file id ', fileId);
    const { id: jobId } = await createFinetuningJob(fileId);
    console.log('created job with id ', jobId);
  }
})();
