import {
  ELEMENT_STRUCTURED_IN_PARENT,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { BehaviorSubject } from 'rxjs';
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { DraggableBlock } from '../block-management';

export type StructuredInputStyleType = Record<string, number>; // Id to width;

export const StructuredInputStyle = createContext<{
  style: BehaviorSubject<number>;
  changeStyle: (id: string, w: number) => void;
}>(null as any);

export const useStructuredInput = () => useContext(StructuredInputStyle);

export const StructuredInputParent: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN_PARENT);

  const [style] = useState(new BehaviorSubject<number>(120));

  const elMap = useRef<StructuredInputStyleType>({});

  const newWidth = useCallback(
    (id: string, w: number) => {
      elMap.current[id] = w;
      const mapMax = Math.max(...Object.values(elMap.current));
      if (mapMax !== style.value) {
        style.next(mapMax);
      }
    },
    [style]
  );

  return (
    <div
      {...attributes}
      css={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <StructuredInputStyle.Provider value={{ style, changeStyle: newWidth }}>
        <DraggableBlock element={element} blockKind="codeLine">
          {children}
        </DraggableBlock>
      </StructuredInputStyle.Provider>
    </div>
  );
};
