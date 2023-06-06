import { useNodePath } from '@decipad/editor-hooks';
import { PlateComponent } from '@decipad/editor-types';
import { p12Bold } from '@decipad/ui';
import { css } from '@emotion/react';

const labelStyles = css({
  ...p12Bold,
});

export const UploadFile: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const path = useNodePath(element);
  console.log(path);
  return (
    <div {...attributes}>
      <div>
        <span css={labelStyles}>Import from file</span>
        <span>(you can also drag & drop)</span>
      </div>
      <textarea></textarea>
      {children}
    </div>
  );
};
