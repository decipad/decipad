import React, { FC } from 'react';
import CodeBlock from '@theme-init/CodeBlock';
import Playground from '../Playground';
import ReactLiveScope from '../ReactLiveScope';

const snapshotSeparator = '\n==> ';

const withLiveEditor = (Component: FC) => {
  const WrappedComponent = (props) => {
    if (props.live) {
      const { children } = props;
      return (
        <Playground scope={ReactLiveScope} {...props}>
          {typeof children === 'string'
            ? children.split(snapshotSeparator)[0]
            : children}
        </Playground>
      );
    }

    return <Component {...props} />;
  };

  return WrappedComponent;
};

export default withLiveEditor(CodeBlock);
