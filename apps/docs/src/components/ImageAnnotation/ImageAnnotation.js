import React, { useState } from 'react';
import './ImageAnnotation.css';

const ImageAnnotation = ({
  src,
  alt,
  caption,
  numbers,
  isOnlyOnHover,
  noNumbers,
  firstSelectedByDefault,
  navigationButtons,
}) => {
  const [hoveredNumber, setHoveredNumber] = useState(null);

  const handleNumberMouseEnter = (number) => {
    setHoveredNumber(number);
  };

  const handleNumberMouseLeave = () => {
    if (firstSelectedByDefault || navigationButtons) {
      return;
    }
    setHoveredNumber(null);
  };

  const circleColor = 'var(--ifm-color-primary-light)';
  const circleHoverColor = 'var(--ifm-menu-color-active)';
  const circleTextColor = 'white';

  const firstNumber = numbers[0]; // Get the first number
  const lastNumber = numbers[numbers.length - 1]; // Get the last number

  // Set the first number as hovered if firstSelectedByDefault is true
  if (firstSelectedByDefault && !hoveredNumber) {
    handleNumberMouseEnter(firstNumber);
  }

  const isFirstLiSelected = hoveredNumber === firstNumber;
  const isLastLiSelected = hoveredNumber === lastNumber;

  return (
    <div style={{ marginBottom: '38px' }}>
      <div
        style={{
          position: 'relative',
          display: 'inline-block',
          marginBottom: caption ? '5px' : '24px',
        }}
      >
        {navigationButtons && (
          <>
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                left: '20px',
                transform: 'translateY(-50%)',
                opacity: isFirstLiSelected ? 0.5 : 1, // Lower opacity if the first li is selected
              }}
            >
              <div
                style={{
                  minWidth: '32px',
                  height: '32px',
                  borderRadius: '4px',
                  backgroundColor: circleColor,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: circleTextColor,
                  fontWeight: 'bold',
                  cursor: isFirstLiSelected ? 'not-allowed' : 'pointer',
                }}
                onClick={() => {
                  if (!isFirstLiSelected) {
                    const currentIndex = numbers.findIndex(
                      (number) => number === hoveredNumber
                    );
                    const previousNumber =
                      currentIndex > 0
                        ? numbers[currentIndex - 1]
                        : numbers[numbers.length - 1];
                    handleNumberMouseEnter(previousNumber);
                  }
                }}
              >
                &#9664;
              </div>
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                left: '55px',
                transform: 'translateY(-50%)',
                opacity: isLastLiSelected ? 0.5 : 1, // Lower opacity if the last li is selected
              }}
            >
              <div
                style={{
                  minWidth: '32px',
                  height: '32px',
                  borderRadius: '4px',
                  backgroundColor: circleColor,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: circleTextColor,
                  fontWeight: 'bold',
                  cursor: isLastLiSelected ? 'not-allowed' : 'pointer',
                }}
                onClick={() => {
                  if (!isLastLiSelected) {
                    const currentIndex = numbers.findIndex(
                      (number) => number === hoveredNumber
                    );
                    const nextNumber =
                      currentIndex < numbers.length - 1
                        ? numbers[currentIndex + 1]
                        : numbers[0];
                    handleNumberMouseEnter(nextNumber);
                  }
                }}
              >
                &#9654;
              </div>
            </div>
          </>
        )}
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
        <ol style={{ listStyleType: 'none', paddingLeft: '10px' }}>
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
