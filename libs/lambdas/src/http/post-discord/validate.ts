import { Buffer } from 'buffer';
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyEventHeaders,
} from 'aws-lambda';
import Boom from '@hapi/boom';
import nacl from 'tweetnacl';
import { discord as discordConfig } from '@decipad/config';

function validateRequestHeaders(
  body: string,
  headers: APIGatewayProxyEventHeaders
): void {
  const { publicKey } = discordConfig();
  if (!publicKey) {
    throw new Error('discord public key is not defined');
  }

  const signature = headers['X-Signature-Ed25519'];
  if (!signature) {
    throw Boom.notAcceptable('Need X-Signature-Ed25519 header');
  }
  const timestamp = headers['X-Signature-Timestamp'];
  if (!timestamp) {
    throw Boom.notAcceptable('Need X-Signature-Timestamp header');
  }

  const isVerified = nacl.sign.detached.verify(
    Buffer.from(timestamp + body),
    Buffer.from(signature, 'hex'),
    Buffer.from(publicKey, 'hex')
  );

  if (!isVerified) {
    throw Boom.notAcceptable('invalid request signature');
  }
}

export async function validate(event: APIGatewayProxyEvent): Promise<any> {
  const { body } = event;
  if (!body) {
    throw Boom.notAcceptable('Need request body');
  }

  validateRequestHeaders(body, event.headers);

  let request;
  try {
    request = JSON.parse(body);
  } catch (err) {
    console.error(err);
    throw Boom.notAcceptable('Error parsing request body');
  }
  if (!request) {
    throw Boom.notAcceptable('Need request body');
  }

  return request;
}
