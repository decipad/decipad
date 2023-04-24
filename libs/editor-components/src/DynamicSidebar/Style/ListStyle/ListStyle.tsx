import React from 'react';

function ListStyle({ activeBlock }: any) {
  return (
    <div
      className={`transition-opacity mt-5 ${
        ['h1', 'h2', 'h3', 'p'].includes('h1')
          ? ''
          : 'opacity-50 cursor-not-allowed pointer-events-none'
      }`}
    >
      <p className="text-xs opacity-50 mb-2 font-medium">List style</p>
      <div className="text-style">
        <div className="text-style__item border-r">
          <p className="text-sm">• Bullet</p>
        </div>

        <div className="text-style__item">
          <p className="text-sm">1. Numbered</p>
        </div>
      </div>
    </div>
  );
}

export default ListStyle;
