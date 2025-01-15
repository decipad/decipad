import { FC } from 'react';

export const AddNewLine: FC = () => {
  return (
    <div
      contentEditable={false}
      className="add-new-line"
      css={{ width: '100%', height: '4px', backgroundColor: 'red' }}
    ></div>
  );
};
