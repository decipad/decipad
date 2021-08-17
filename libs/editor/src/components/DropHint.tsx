import { FC, ReactNode } from 'react';

interface DropHintProps {
  isActive: boolean;
  children: ReactNode;
}

// TODO: this is a quick and dirty solution.
// TODO: Do proper styling using the Deci UI toolkit.

const activeStyle = {
  position: 'absolute',
  backgroundColor: 'rgba(0,0,0,0.1)',
  color: '#fff',
  textAlign: 'center',
  padding: '14em 0',
  margin: '0 auto',
  zIndex: 1000,
  width: '100%',
  fontSize: '30px',
  // size: '10em',
  fontWeight: 'bold',
  borderRadius: '2%',
};

const activeChildrenWrapperStyle = {
  zIndex: 0,
  backgroundColor: 'rgba(255,255,255,0.9)',
};

export function DropHint({
  children,
  isActive,
}: DropHintProps): ReturnType<FC> {
  // TODO: style this accordingly
  const style = isActive ? activeStyle : {};
  const childrenStyle = isActive ? activeChildrenWrapperStyle : {};
  return (
    <>
      {isActive ? (
        <div style={style}>
          <p>Drop here</p>
        </div>
      ) : null}
      <div style={childrenStyle}>{children}</div>
    </>
  );
}
