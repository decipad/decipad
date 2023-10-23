import Boom from '@hapi/boom';

import { expectAuthenticated } from '@decipad/services/authentication';

import handle from '../handle';
import { thirdParty } from '@decipad/backend-config';
import fs from 'fs';
import fetch from 'node-fetch';
import FormData from 'form-data';
import { ElapsedEventTime, Feedback } from '@decipad/react-contexts';

export interface FeedbackObject {
  rating: 'like' | 'dislike';
  message: string;
  feedback: Feedback;
}

const DISCORD_API_URL = 'https://discord.com/api/webhooks';

const CHANNEL_TOKEN = thirdParty().discord.channelToken;
const CHANNEL_ID = thirdParty().discord.channelId;

export const handler = handle(async (event) => {
  await expectAuthenticated(event);

  let { body } = event;
  if (!body) {
    throw Boom.notAcceptable('Missing request body');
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
        return `- ${ev}: \`${time}ms\` (${(
          (time / getTotalElapsedTime(elapsed)) *
          100
        ).toFixed(2)}%)`;
      });
    };

    const discordMessage = [
      `New feedback submitted :tada:`,
      `**Rating**: ${ratingToEmoji[rating]}`,
      `**Feedback Message**:`,
      `> ${message}`,
      `**Initial Prompt**: ${feedback.prompt}`,
      `**Errors**: ${feedback.error || 'No errors :white_check_mark:'}`,
      `**Changes Summary**:`,
      `> ${feedback.summary}`,
      `**Elapsed Time**:`,
      createElapsedTimeStrings(feedback.elapsed).join('\n'),
      '---',
      `Operations & notebook attached below :arrow_down:`,
    ].join('\n');

    return discordMessage;
  }

  async function sendMessage(data: FeedbackObject, webhookUrl: string) {
    const formData = new FormData();
    try {
      formData.append('content', transformToDiscordMessage(data));
    } catch (e) {
      throw Boom.internal(`Failed to create message`);
    }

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
      throw Boom.internal(
        `Failed to send message. Status: ${response.status}. Body: ${responseBody}`
      );
    }
  }

  async function sendOperationsAttachment(
    operations: FeedbackObject['feedback']['operations'],
    webhookUrl: string
  ) {
    try {
      const operationsPath = 'operations.json';
      const operationsString = JSON.stringify(operations, null, 2);

      fs.writeFileSync(operationsPath, operationsString, 'utf8');

      const formData = new FormData();
      formData.append('file', fs.createReadStream(operationsPath), {
        filename: 'operations.json',
      });

      const response = await fetch(webhookUrl, {
        method: 'POST',
        body: formData,
        headers: formData.getHeaders(),
      });

      if (!response.ok) {
        const responseBody = await response.text();
        console.error(
          `Failed to send notebook attachment. Status: ${response.status}. Body: ${responseBody}`
        );
        throw Boom.internal(
          `Failed to send notebook attachment. Status: ${response.status}. Body: ${responseBody}`
        ).reformat(true);
      }

      fs.unlinkSync(operationsPath);
    } catch (e) {
      throw Boom.internal(`Failed to write operations to file`).reformat(true);
    }
  }

  async function sendNotebookAttachment(
    notebook: FeedbackObject['feedback']['notebook'],
    webhookUrl: string
  ) {
    try {
      const notebookPath = 'notebook.json';
      const notebookString = JSON.stringify(notebook, null, 2);

      fs.writeFileSync(notebookPath, notebookString, 'utf8');

      const formData = new FormData();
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
          `Failed to send notebook attachment. Status: ${response.status}. Body: ${responseBody}`
        );
        throw Boom.internal(
          `Failed to send notebook attachment. Status: ${response.status}. Body: ${responseBody}`
        ).reformat(true);
      }

      fs.unlinkSync(notebookPath);
    } catch (e) {
      throw Boom.internal(`Failed to write notebook to file`).reformat(true);
    }
  }

  const sendData = async (data: FeedbackObject, url: string) => {
    await sendMessage(data, url);
    await sendOperationsAttachment(data.feedback.operations, url);
    await sendNotebookAttachment(data.feedback.notebook, url);
  };

  const data: FeedbackObject = JSON.parse(body);
  await sendData(data, `${DISCORD_API_URL}/${CHANNEL_ID}/${CHANNEL_TOKEN}`);

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message: 'Feedback sent' }),
  };
});
