import { cssVar } from 'libs/ui/src/primitives';
import { useEffect, useRef, useState } from 'react';
import { chartAxisFontStyles } from '../Charts/styles';

interface EditableSvgLabelProps {
  text?: string;
  onTextChange?: (newText: string) => void;
  x: number;
  y: number;
  yAxis?: boolean;
  foreignObjectWidth: number;
  foreignObjectHeight: number;
  transform?: string;
  placeholder?: string;
  isExporting?: boolean;
}

export const EditableAxisLabel = ({
  text,
  onTextChange,
  x,
  y,
  yAxis = false,
  foreignObjectWidth = 100,
  foreignObjectHeight = 30,
  transform,
  placeholder = 'Add label',
  isExporting = false,
}: EditableSvgLabelProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(text);
  const [textWidth, setTextWidth] = useState(0);
  const textRef = useRef<SVGTextElement>(null);
  const dontRender = onTextChange === undefined;

  useEffect(() => {
    if (textRef.current) {
      setTextWidth(textRef.current.getComputedTextLength());
    }
  }, [text, inputValue]);

  const yOffset = yAxis ? 20 : 0;
  const xOffset = yAxis ? -foreignObjectWidth : 0;
  const xOffset2 = yAxis ? 45 : 0;
  const inputOffset = -28;

  const handleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    onTextChange && inputValue && onTextChange(inputValue);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const textStyle = text
    ? {
        cursor: 'pointer',
        ...chartAxisFontStyles,
      }
    : {
        ...chartAxisFontStyles,
        cursor: 'pointer',
        fill: cssVar('textDisabled'),
        fontStyle: 'italic',
      };

  if (dontRender) {
    return null;
  }

  if (isEditing) {
    return (
      <foreignObject
        x={x + xOffset + xOffset2}
        y={y + inputOffset + yOffset}
        style={{ ...chartAxisFontStyles, backgroundColor: 'transparent' }}
        width={foreignObjectWidth}
        height={foreignObjectHeight}
      >
        <input
          type="text"
          value={inputValue}
          onChange={handleChange}
          onBlur={handleBlur}
          autoFocus
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            background: 'transparent',
            fontSize: 'inherit',
            fontFamily: 'inherit',
            textAlign: yAxis ? 'right' : 'left',
            color: 'inherit',
          }}
          placeholder={placeholder}
        />
      </foreignObject>
    );
  }

  return text || !isExporting ? (
    <text
      x={x + (yAxis ? -textWidth : 0) + xOffset2}
      y={y + yOffset}
      transform={transform}
      onClick={handleClick}
      style={textStyle}
      ref={textRef}
      data-remove-on-export={text ? 'false' : 'true'}
    >
      {text || placeholder}
    </text>
  ) : null;
};
