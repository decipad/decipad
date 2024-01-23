import Boom from '@hapi/boom';
import { getDefined } from '@decipad/utils';
import { parseNotebookUrl } from '@decipad/backend-utils';
import {
  NotebookWriteApplicationCommandDataOption,
  NotebookReadApplicationCommandDataOption,
  NotebookApplicationCommandDataOption,
  FeatureApplicationCommandDataOption,
  FeatureAddCommandDataOption,
} from '../command';

async function write(
  options: NotebookWriteApplicationCommandDataOption['options']
): Promise<string> {
  const option = getDefined(
    options.find((o) => o.name === 'url'),
    'no option named url'
  );
  const user = options.find((o) => o.name === 'user');

  const url = (option.value ?? '').toLowerCase();
  const { prEnvId, notebookId } = parseNotebookUrl(url);

  if (!user) {
    throw Boom.notAcceptable('Not implemented yet');
  }

  const userId = user;

  return `${prEnvId} ${userId} ${notebookId}`;
}

async function add(
  options: FeatureAddCommandDataOption['options']
): Promise<string> {
  const { value } = options[0];
  const { notebookId } = parseNotebookUrl(value);
}

export default function feature(
  options: FeatureApplicationCommandDataOption[]
): Promise<string> {
  if (options.length !== 1) {
    throw Boom.notAcceptable('notebook command should only have one option');
  }
  const option = options[0];
  switch (option.name) {
    case 'add': {
      return add(option.options);
    }
    default: {
      throw Boom.notAcceptable(
        `Unknown option ${
          (option as NotebookApplicationCommandDataOption).name
        }`
      );
    }
  }
}
