import React from 'react';
import { DeciRuntimeContext } from './DeciRuntimeContext'

export function DeciRuntimeConsumer({ children, ...props }) {
  return (
    <DeciRuntimeContext.Consumer>
      {
        (runtime) => {
          const childrenWithProps = React.Children.map(children, (child) => {
            if (React.isValidElement(child)) {
              return React.cloneElement(child, { runtime });
            }
            return child;
          });

          return childrenWithProps
        }
      }
    </DeciRuntimeContext.Consumer>
  );
}