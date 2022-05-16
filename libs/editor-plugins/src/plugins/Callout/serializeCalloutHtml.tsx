import { getNodeString, SerializeHtml } from '@udecode/plate';

export const serializeCalloutHtml: SerializeHtml = ({ element }) => {
  return (
    <div
      data-type="callout"
      data-color={element.color}
      data-icon={element.icon}
    >
      {getNodeString(element)}
    </div>
  );
};
