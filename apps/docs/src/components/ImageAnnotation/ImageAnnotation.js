import React, { useState } from 'react';
import './ImageAnnotation.css';

const ImageAnnotation = ({
  src,
  alt,
  caption,
  numbers,
  isOnlyOnHover,
  noNumbers,
}) => {
  const [hoveredNumber, setHoveredNumber] = useState(null);

  const handleNumberMouseEnter = (number) => {
    setHoveredNumber(number);
  };

  const handleNumberMouseLeave = () => {
    setHoveredNumber(null);
  };

  const circleColor = 'var(--ifm-color-primary-light)';
  const circleHoverColor = 'var(--ifm-menu-color-active)';
  const circleTextColor = 'white';

  return (
    <div style={{ marginBottom: '38px' }}>
      <div
        style={{
          position: 'relative',
          display: 'inline-block',
          marginBottom: caption ? '5px' : '24px',
        }}
      >
        <img src={src} alt={alt} className={`annotation-img`} />
        {numbers.map((number, index) => {
          const isHovered = hoveredNumber === number;
          const {
            xPercent,
            yPercent,
            value,
            tooltip,
            description,
            widthPercent,
            heightPercent,
          } = number;
          if (widthPercent && heightPercent) {
            // Render rectangle annotation
            return (
              <span
                style={{
                  display: isOnlyOnHover && !isHovered ? 'none' : 'inherit',
                }}
              >
                <div
                  key={index}
                  className={`rectangle-annotation ${
                    isHovered ? 'pulse' : ''
                  } ${isHovered ? 'hovered' : ''}`} // Add the pulse and hovered classes when appropriate
                  style={{
                    position: 'absolute',
                    top: `${yPercent}%`,
                    left: `${xPercent}%`,
                    width: `${widthPercent}%`,
                    height: `${heightPercent}%`,
                  }}
                  data-number={value}
                  onMouseEnter={() => handleNumberMouseEnter(number)}
                  onMouseLeave={handleNumberMouseLeave}
                >
                  <div
                    className={`rectangle-value ${isHovered ? 'hovered' : ''}`}
                  >
                    {value}
                  </div>
                  {isHovered && tooltip && (
                    <div
                      className="tooltip"
                      dangerouslySetInnerHTML={{ __html: tooltip }}
                    />
                  )}
                </div>
              </span>
            );
          }
          // Render circle annotation
          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                top: `${yPercent}%`,
                left: `${xPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
              data-number={value}
            >
              <div
                style={{
                  minWidth: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: isHovered ? circleHoverColor : circleColor,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: circleTextColor,
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  animation: `${isHovered ? 'pulse 2s infinite' : 'none'}`,
                }}
                onMouseEnter={() => handleNumberMouseEnter(number)}
                onMouseLeave={handleNumberMouseLeave}
              >
                {value}
              </div>
              {isHovered && tooltip && (
                <div
                  className="tooltip"
                  dangerouslySetInnerHTML={{ __html: tooltip }}
                />
              )}
            </div>
          );
        })}
      </div>
      {caption && <p dangerouslySetInnerHTML={{ __html: caption }} />}
      {numbers.some((number) => number.description) && (
        <ol style={{ listStyleType: 'none' }}>
          {numbers.map((number, index) => {
            if (!number.description) {
              return null; // Skip rendering if description is not present
            }
            const isHovered = hoveredNumber === number;
            return (
              <li
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  marginBottom: '10px',
                }}
                onMouseEnter={() => handleNumberMouseEnter(number)}
                onMouseLeave={handleNumberMouseLeave}
              >
                <div
                  style={{
                    minWidth: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: isHovered ? circleHoverColor : circleColor,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: circleTextColor,
                    fontWeight: 'bold',
                    marginRight: '8px',
                  }}
                >
                  {number.value}
                </div>
                <div dangerouslySetInnerHTML={{ __html: number.description }} />
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};

export default ImageAnnotation;

/*
Example


import ImageAnnotation from '@site/src/components/ImageAnnotation/ImageAnnotation';

<ImageAnnotation
src="http://localhost:3000/docs/img/thumbnails/thumbnail-first-notebook.png"
alt="Your Image"
numbers={[
{ xPercent: 50, yPercent: 25, value: 1, tooltip: 'Tooltip 1' },
{ xPercent: 70, yPercent: 10, value: 2, description: 'Description 2', tooltip: `<b>Tooltip</b> <br/> 2 dasd dsa sd sdasd das` },
{ xPercent: 20, yPercent: 10, value: 3, description: 'Description 3' },
{ xPercent: 20, yPercent: 20, value: 5, tooltip: 'Rectangle Tooltip', widthPercent: 20, heightPercent: 60, description: 'Description 5' },
{
xPercent: 30,
yPercent: 10,
value: 4,
description: `

<li>
<strong>Add Formulas to a Table:</strong>
<ul>
<li>You can add formulas to a table by clicking on any cell and starting with the equals sign (=).</li>
<li>Alternatively, you can add formulas to a column by clicking on the column &#9660; and selecting <code>Formula</code>.</li>
</ul>
</li>
`,
},
]}
/>



*/
