import Boom from '@hapi/boom';
import { getDefined } from '@decipad/utils';
import tables from '@decipad/services/tables';
import { Command, CommandReply } from './command';
import commands from './commands';

async function verifyAuth(command: Command) {
  const discordUser = getDefined(command.member?.user, 'no command user');
  const userKeyId = `discord:${discordUser.id}`;

  const data = await tables();
  const userKey = await data.userkeys.get({ id: userKeyId });
  if (!userKey) {
    throw Boom.forbidden(`Could not find user key with id ${userKeyId}`);
  }

  console.log('userKey', userKey);
  const superAdmin = await data.superadminusers.get({
    id: userKey.user_id,
  });
  console.log('superAdmin', superAdmin);
  if (!superAdmin) {
    throw Boom.forbidden(
      `Could not find super admin permissions for your user`
    );
  }
}

async function parseAndReplyToCommand(command: Command): Promise<string> {
  console.log('HERE 1');
  await verifyAuth(command);
  console.log('HERE 2');
  const commandData = getDefined(command.data, 'no command data');
  switch (commandData.name) {
    case 'allowlist': {
      console.log('HERE 3', commandData.name);
      return commands.allowlist(commandData.options);
    }
    case 'superadmins': {
      console.log('HERE 4', commandData.name);
      return commands.superadmins(commandData.options);
    }
    default: {
      throw Boom.notImplemented(
        `command not recognized: ${(commandData as Command['data'])?.name}`
      );
    }
  }
}

export async function processCommand(command: Command): Promise<CommandReply> {
  console.log('processCommand:', command);
  const replyContent = await parseAndReplyToCommand(command);
  console.log('reply:', replyContent);
  return {
    tts: false,
    content: replyContent,
    embeds: [],
    allowed_mentions: { parse: [] },
  };
}
