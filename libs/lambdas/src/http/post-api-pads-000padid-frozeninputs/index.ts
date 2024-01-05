/* eslint-disable import/no-import-module-exports */
import { notAcceptable, notFound } from '@hapi/boom';
import { APIGatewayProxyResultV2 } from 'aws-lambda';
import { resource } from '@decipad/backend-resources';
import tables from '@decipad/tables';
import handle from '../handle';
import { nanoid } from 'nanoid';

const notebooks = resource('notebook');

export const handler = handle(
  async (event, user): Promise<APIGatewayProxyResultV2> => {
    const padId = event.pathParameters?.padid;
    if (!padId) {
      throw notAcceptable('missing parameters');
    }
    await notebooks.expectAuthorized({
      user,
      recordId: padId,
      minimumPermissionType: 'READ',
    });

    const data = await tables();
    const pad = await data.pads.get({ id: padId });
    if (!pad) {
      throw notFound();
    }

    let { body } = event;
    if (!body) {
      throw notAcceptable('missing body');
    }

    if (event.isBase64Encoded) {
      body = Buffer.from(body, 'base64').toString('utf-8');
    }

    const seq = `${Date.now()}${nanoid()}`;

    await data.frozeninputs.create({
      id: padId,
      seq,
      createdBy: user?.id,
      content: body,
    });

    return {
      statusCode: 201,
    };
  }
);
