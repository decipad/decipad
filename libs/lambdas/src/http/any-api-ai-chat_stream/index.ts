/* eslint-disable camelcase */
// import { services } from '@architect/functions';
// import { getDefined, timeout } from '@decipad/utils';
import { streamifyResponse } from 'lambda-stream';

export const handler = streamifyResponse(
  async (event, responseStream, context) => {
    const httpResponseMetadata = {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html',
      },
    };

    responseStream = awslambda.HttpResponseStream.from(
      responseStream,
      httpResponseMetadata
    );

    responseStream.write('<html>');
    responseStream.write('<p>Hello!</p>');

    responseStream.write("<h1>Let's start streaming response</h1>\n");
    await new Promise((r) => setTimeout(r, 1000));
    responseStream.write('<h2>Serverless</h2>\n');
    await new Promise((r) => setTimeout(r, 1000));
    responseStream.write('<h3>Is</h3>\n');
    await new Promise((r) => setTimeout(r, 1000));
    responseStream.write('<h3>Way</h3>\n');
    await new Promise((r) => setTimeout(r, 1000));
    responseStream.write('<h3>More</h3>\n');
    await new Promise((r) => setTimeout(r, 1000));
    responseStream.write('<h3>Mature</h3>\n');
    await new Promise((r) => setTimeout(r, 1000));
    responseStream.write('<p>DONE!</p>\n');
    responseStream.end();
  }
);
