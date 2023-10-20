import Boom from '@hapi/boom';

import { expectAuthenticated } from '@decipad/services/authentication';

import handle from '../handle';
import { thirdParty } from '@decipad/backend-config';
import fs from 'fs';
import fetch from 'node-fetch';
import FormData from 'form-data';
import { ElapsedEventTime, FeedbackData } from '@decipad/react-contexts';

export interface FeedbackObject {
  rating: 'like' | 'dislike';
  message: string;
  feedback: FeedbackData;
}

// Discord API base URL
const DISCORD_API_URL = 'https://discord.com/api/webhooks';

// Your bot token and the channel ID
const CHANNEL_TOKEN = thirdParty().discord.channelToken;
const CHANNEL_ID = thirdParty().discord.channelId;

export const handler = handle(async (event) => {
  await expectAuthenticated(event);

  let { body } = event;
  if (!body) {
    throw Boom.notAcceptable('missing body');
  }
  if (event.isBase64Encoded) {
    body = Buffer.from(body, 'base64').toString('utf-8');
  }

  function transformToDiscordMessage(data: FeedbackObject): string {
    const { rating, message, feedback } = data;

    const ratingToEmoji = {
      like: ':thumbsup:',
      dislike: ':thumbsdown:',
    };

    const getTotalElapsedTime = (elapsed: ElapsedEventTime | undefined) => {
      if (!elapsed) {
        return 0;
      }
      return Object.values(elapsed).reduce((acc, curr) => acc + curr, 0);
    };

    const createElapsedTimeStrings = (
      elapsed: ElapsedEventTime | undefined
    ) => {
      if (!elapsed) {
        return [];
      }
      return Object.entries(elapsed).map(([ev, time]) => {
        return `${ev}: \`${time}ms\` (${(
          (time / getTotalElapsedTime(elapsed)) *
          100
        ).toFixed(2)}%)`;
      });
    };

    const discordMessage = [
      `New feedback submitted :tada:`,
      `**Rating**: ${ratingToEmoji[rating]}`,
      `**Feedback Message**: ${message}`,
      `**Initial Prompt**: ${feedback.prompt}`,
      `**Errors**: ${feedback.error || 'No errors :white_check_mark:'}`,
      `**Elapsed Time**:`,
      createElapsedTimeStrings(feedback.elapsed).join('\n'),
      `**Changes Summary**: ${feedback.summary}`,
      `**Operations**: \`\`\`${JSON.stringify(
        feedback.operations,
        null,
        2
      )}\`\`\``,
      `Notebook attached below :arrow_down:`,
    ].join('\n');

    return discordMessage;
  }

  async function sendMessageWithAttachmentsToWebhook(
    data: FeedbackObject,
    webhookUrl: string
  ) {
    const notebookPath = 'notebook.json';

    const notebookJson = JSON.stringify(data.feedback.notebook, null, 2);

    console.log('RESPONSE_LENGTH', transformToDiscordMessage(data).length);

    fs.writeFileSync(notebookPath, notebookJson, 'utf8');

    const formData = new FormData();
    formData.append('content', transformToDiscordMessage(data));
    formData.append('file', fs.createReadStream(notebookPath), {
      filename: 'notebook.json',
    });

    const response = await fetch(webhookUrl, {
      method: 'POST',
      body: formData,
      headers: formData.getHeaders(),
    });

    if (!response.ok) {
      const responseBody = await response.text();
      console.error(
        `Failed to send message. Status: ${response.status}. Body: ${responseBody}`
      );
      throw new Error(
        `Failed to send message. Status: ${response.status}. Body: ${responseBody}`
      );
    }

    fs.unlinkSync(notebookPath);
  }

  try {
    const data: FeedbackObject = JSON.parse(body);
    await sendMessageWithAttachmentsToWebhook(
      data,
      `${DISCORD_API_URL}/${CHANNEL_ID}/${CHANNEL_TOKEN}`
    );
  } catch (e) {
    throw Boom.internal('Unable to send message to Discord');
  }

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message: 'Feedback sent successfully' }),
  };
});
