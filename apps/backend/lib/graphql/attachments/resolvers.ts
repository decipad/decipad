import { nanoid } from 'nanoid';
import { UserInputError, ForbiddenError } from 'apollo-server-lambda';
import { requireUser, check } from '../authorization';
import { getCreateAttachmentForm as getForm, getSize } from '../../s3/upload';
import tables from '../../tables';

export interface ICreateAttachmentFormParams {
  padId: string;
  fileName: string;
  fileType: string;
}

export default {
  Query: {
    async getCreateAttachmentForm(
      _: any,
      { padId, fileName, fileType }: ICreateAttachmentFormParams,
      context: GraphqlContext
    ) {
      const padResource = `/pads/${padId}`;
      const user = await check(padResource, context, 'WRITE');

      const form = await getForm(padId, fileName, fileType);

      const data = await tables();
      const newFileAttachment = {
        id: nanoid(),
        user_id: user.id,
        resource_uri: padResource,
        filename: form.fileName,
        filetype: form.fileType,
      };
      await data.futurefileattachments.create(newFileAttachment);

      return {
        url: form.url,
        handle: newFileAttachment.id,
        fields: Object.entries(form.fields).reduce((fields, [key, value]) => {
          fields.push({ key, value });
          return fields;
        }, [] as { key: string; value: string }[]),
      };
    },
  },

  Mutation: {
    async attachFileToPad(
      _: any,
      { handle }: { handle: string },
      context: GraphqlContext
    ) {
      const user = requireUser(context);

      const data = await tables();
      const attachment = await data.futurefileattachments.get({ id: handle });
      if (!attachment) {
        throw new UserInputError('No such attachment handle was found');
      }

      if (attachment.user_id !== user.id) {
        throw new ForbiddenError('File was not uploaded by the same user');
      }

      const resource = attachment.resource_uri;
      await check(resource, context, 'WRITE');

      await data.fileattachments.create({
        ...attachment,
        filesize: await getSize(attachment.filename),
      });

      await data.futurefileattachments.delete({ id: handle });
    },
  },
};
