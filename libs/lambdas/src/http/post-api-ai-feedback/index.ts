import Boom from '@hapi/boom';

import { expectAuthenticated } from '@decipad/services/authentication';

import handle from '../handle';
import { thirdParty } from '@decipad/backend-config';

// Discord API base URL
const DISCORD_API_URL = 'https://discord.com/api/v8';

// Your bot token and the channel ID
const BOT_TOKEN = thirdParty().discordBot.token;
const CHANNEL_ID = thirdParty().discordBot.channelId;

export const handler = handle(async (event) => {
  await expectAuthenticated(event);

  let { body } = event;
  if (!body) {
    throw Boom.notAcceptable('missing body');
  }
  if (event.isBase64Encoded) {
    body = Buffer.from(body, 'base64').toString('utf-8');
  }

  try {
    fetch(
      `https://discord.com/api/webhooks/1164225554824826961/rJLUz9bxS-oRyvOEH5dW8ZBM-9qi4Wme0do7JJ_T7Dpg0ZLQo4-pyNCTy8TmhWg9uyJB`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: body,
        }),
      }
    );
  } catch (e) {
    throw Boom.internal('Unable to send message to Discord');
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify('success'),
  };
});
