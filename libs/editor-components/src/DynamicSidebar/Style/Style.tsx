import React from 'react';
import TextStyle from './TextStyle/TextStyle';
import ListStyle from './ListStyle/ListStyle';

const Style = ({ block }: any) => {
  console.log('block', block);
  return (
    <div className="fade-up">
      {['h1', 'h2', 'h3', 'p'].includes(block?.type) && (
        <TextStyle activeBlock={block} />
      )}
      {['h1', 'h2', 'h3', 'p'].includes(block?.type) && (
        <ListStyle activeBlock={block} />
      )}
    </div>
  );
};

export default Style;
