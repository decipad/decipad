import { check } from '../authorization';
import { getCreateAttachmentForm as getForm } from '../../s3/upload';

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
      await check(padResource, context, 'WRITE');
      const form = await getForm(padId, fileName, fileType);
      console.log('FORM:', form);
      return {
        url: form.url,
        fileName: form.fileName,
        fileType: form.fileType,
        fields: Object.entries(form.fields).reduce((fields, [key, value]) => {
          fields.push({ key, value });
          return fields;
        }, [] as { key: string; value: string }[]),
      };
    },
  },
};
