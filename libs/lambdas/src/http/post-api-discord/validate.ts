import { Buffer } from 'buffer';
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyEventHeaders,
} from 'aws-lambda';
import Boom from '@hapi/boom';
import nacl from 'tweetnacl';
import * as Interactions from 'discord-api-types/payloads/v9/interactions';
import { discord, discord as discordConfig } from '@decipad/config';
import { getHeader } from '../get-header';

function validateRequestHeaders(
  body: string,
  headers: APIGatewayProxyEventHeaders
): void {
  console.log('validateRequestHeaders', body);
  const { publicKey } = discordConfig();
  if (!publicKey) {
    throw new Error('discord public key is not defined');
  }

  const signature = getHeader('X-Signature-Ed25519', headers);
  if (!signature) {
    throw Boom.badRequest('Need X-Signature-Ed25519 header');
  }
  const timestamp = getHeader('X-Signature-Timestamp', headers);
  if (!timestamp) {
    throw Boom.badRequest('Need X-Signature-Timestamp header');
  }

  console.log('public key is', publicKey.toString('base64'));

  const message = timestamp + body;
  console.log('message:', message);
  const isVerified = nacl.sign.detached.verify(
    Buffer.from(message),
    Buffer.from(signature, 'base64'),
    publicKey
  );

  if (!isVerified) {
    throw Boom.unauthorized('Invalid request signature');
  }
}

function validateRequest(request: Interactions.APIApplicationCommand) {
  if (request.application_id !== discord().appId) {
    throw Boom.badRequest('Invalid app id');
  }
}

export async function validate(event: APIGatewayProxyEvent): Promise<any> {
  let { body } = event;
  if (!body) {
    throw Boom.badRequest('Need request body');
  }
  if (event.isBase64Encoded) {
    body = Buffer.from(body, 'base64').toString('utf-8');
  }

  validateRequestHeaders(body, event.headers);
  let request: Interactions.APIApplicationCommand;
  try {
    request = JSON.parse(body);
    validateRequest(request);
  } catch (err) {
    console.error(err);
    throw Boom.badRequest('Error parsing request body');
  }
  if (!request) {
    throw Boom.badRequest('Need request body');
  }

  return request;
}
