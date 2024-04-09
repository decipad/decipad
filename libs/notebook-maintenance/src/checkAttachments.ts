import { getNotebookContent } from '@decipad/backend-notebook-content';
import {
  ELEMENT_IMAGE,
  ELEMENT_LIVE_CONNECTION,
  type ImageElement,
  type LiveConnectionElement,
  type TabElement,
} from '@decipad/editor-types';
import tables from '@decipad/tables';
import { getDefined } from '@decipad/utils';

function getIdFromUrl(url: string): string {
  return getDefined(url.split('/').at(-1));
}

/**
 * Checks that every pad attachment corresponds to an existing image/csv/json
 * on the pad.
 *
 * This function tackles dangling storage, where the user deletes something
 * but for whatever reason we don't catch it on our graphql server.
 *
 */
export const checkAttachments = async (notebookId: string) => {
  const data = await tables();

  const { Items: padAttachments } = await data.fileattachments.query({
    IndexName: 'byResource',
    KeyConditionExpression: 'resource_uri = :resource_uri',
    ExpressionAttributeValues: {
      ':resource_uri': `/pads/${notebookId}`,
    },
  });

  const content = await getNotebookContent(notebookId);

  const tabs = content.children as Array<TabElement>;
  const allElements = tabs.map((t) => t.children ?? []).flat();

  const attachableElements = allElements.filter(
    (e): e is ImageElement | LiveConnectionElement =>
      e.type === ELEMENT_IMAGE ||
      (e.type === ELEMENT_LIVE_CONNECTION &&
        (e.source === 'csv' || e.source === 'json'))
  );

  await Promise.all(
    padAttachments.map((attachment) => {
      const element = attachableElements.find(
        (i) => getIdFromUrl(i.url) === attachment.id
      );

      //
      // If we cannot find the element.
      // Then that means we have an attachment in the DB, but not
      // a corresponding attachment on the pad, so the user might have deleted it
      // when they were offline or something.
      //
      // So we must regain that storage by deleting this attachment
      //
      if (element != null) {
        return;
      }

      return data.fileattachments.delete({ id: attachment.id });
    })
  );
};
