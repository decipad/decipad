import { useSelected } from 'slate-react';
import {
  createTPluginFactory,
  ELEMENT_EXPRESSION_REF,
} from '@decipad/editor-types';
import { useResult } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';

export const createExprRefPlugin = createTPluginFactory({
  key: ELEMENT_EXPRESSION_REF,
  type: ELEMENT_EXPRESSION_REF,
  isElement: true,
  isInline: true,
  isVoid: true,
  // isLeaf: true,
  // withOverrides: withMagicNumberOverrides,
  component: (props) => {
    console.log('IM HERE');

    const selected = useSelected();
    const result = useResult(props.element.blockId);

    const name = result?.type === 'computer-result' && result?.variableName;

    return (
      <span
        style={{
          backgroundColor: 'rgba(255, 0,0,.12)',
          outline: selected ? '1px solid red' : undefined,
        }}
        data-shit="true"
        {...props.attributes}
      >
        {props.children}
        <span>
          {name}
          {/* {result?.result == null ? (
            'fuck you'
          ) : (
            <organisms.CodeResult variant="inline" {...result.result} />
          )} */}
        </span>
      </span>
    );
  },
  // component: (props) => {
  //   return <MagicNumber {...props} />;
  // },
  plugins: [
    // createNormalizeMagicNumbersPlugin(),
    // createMagicNumberCursorPlugin(),
    // createMagicCursorKeysPlugin(),
  ],
});
