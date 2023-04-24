import React from 'react';
import { useStore } from '../../../../context/NotebookContext';
import './TextStyle.scss';

function TextStyle({ activeBlock }: any) {
  return (
    <div
      className={`transition-opacity ${
        ['h1', 'h2', 'h3', 'p'].includes('h1')
          ? ''
          : 'opacity-50 cursor-not-allowed pointer-events-none'
      }`}
    >
      <p className="text-xs opacity-50 mb-2 font-medium">Text style</p>
      <div className="text-style">
        <div
          className={`text-style__item border-r ${
            'activeBlock.tag' === 'h1' ? 'active' : ''
          }`}
        >
          <p className="font-medium text-2xl">H1</p>
        </div>

        <div
          className={`text-style__item border-r ${
            'activeBlock.tag' === 'h2' ? 'active' : ''
          }`}
        >
          <p className="font-medium text-xl">H2</p>
        </div>

        <div
          className={`text-style__item border-r ${
            'activeBlock.tag' === 'h3' ? 'active' : ''
          }`}
        >
          <p className="font-medium text-l">H3</p>
        </div>

        <div
          className={`text-style__item ${
            'activeBlock.tag' === 'p' ? 'active' : ''
          }`}
        >
          <p className="text-sm">Body</p>
        </div>
      </div>
    </div>
  );
}

export default TextStyle;
