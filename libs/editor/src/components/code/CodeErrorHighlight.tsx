import { atoms } from '@decipad/ui';
import { PlateComponent } from '../../utils/components';

export const CodeErrorHighlight: PlateComponent = ({
  attributes,
  children,
}) => {
  return (
    <span
      {...attributes}
      style={{
        // textDecoration: 'underline',
        // textDecorationColor: 'red',
        // textDecorationStyle: 'wavy',
        borderBottom: '1px solid red',
      }}
    >
      {children}
    </span>
  );
};
