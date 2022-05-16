import { getNodeString, SerializeHtml } from '@udecode/plate';

export const serializeCodeLineHtml: SerializeHtml = ({
  element,
}): JSX.Element => {
  return <code>{getNodeString(element)}</code>;
};
