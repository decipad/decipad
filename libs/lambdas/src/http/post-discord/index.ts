import * as Interactions from 'discord-api-types/payloads/v9/interactions';
import handle from '../handle';
import { validate } from './validate';

async function handleRequest(
  request: Interactions.APIApplicationCommand
): Promise<Interactions.InteractionResponseType> {
  request.type;
}

export const handler = handle(async (event) => {
  console.log('discord hey', event);
  const request = (await validate(event)) as Interactions.APIApplicationCommand;
  const response = await handleRequest(request);

  return {
    statusCode: 200,
    body: response,
  };
});
