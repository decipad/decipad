import { PlateComponent } from '@decipad/editor-types';

export const CodeToken: PlateComponent<{
  leaf: {
    parentNodeType: string;
    nodeType: string;
    tokenType: string;
  };
}> = ({ children, leaf }) => {
  return (
    <span
      data-parent-type={leaf.parentNodeType}
      data-node-type={leaf.nodeType}
      data-token-type={leaf.tokenType}
    >
      {children}
    </span>
  );
};
