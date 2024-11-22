import { PlateComponent } from '@decipad/editor-types';
import { cx } from 'class-variance-authority';

export const CodeToken: PlateComponent<{
  leaf: {
    parentNodeType: string;
    nodeType: string;
  };
}> = ({ children, leaf }) => {
  return (
    <span
      className={cx(
        `parentType-${leaf.parentNodeType}`,
        `nodeType-${leaf.nodeType}`
      )}
      data-token-type="code"
    >
      {children}
    </span>
  );
};
