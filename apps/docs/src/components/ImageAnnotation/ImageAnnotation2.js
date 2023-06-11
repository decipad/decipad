import React, { useState } from 'react';
import './ImageAnnotation.css';

const ImageAnnotation = ({
  src,
  caption,
  steps,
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

  const firstNumber = steps[0]; // Get the first number
  const lastNumber = steps[steps.length - 1]; // Get the last number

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
                    const currentIndex = steps.findIndex(
                      (number) => number === hoveredNumber
                    );
                    const previousNumber =
                      currentIndex > 0
                        ? steps[currentIndex - 1]
                        : steps[steps.length - 1];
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
                    const currentIndex = steps.findIndex(
                      (number) => number === hoveredNumber
                    );
                    const nextNumber =
                      currentIndex < steps.length - 1
                        ? steps[currentIndex + 1]
                        : steps[0];
                    handleNumberMouseEnter(nextNumber);
                  }
                }}
              >
                &#9654;
              </div>
            </div>
          </>
        )}
        <img
          src={hoveredNumber ? hoveredNumber.src : steps[0].src}
          alt={hoveredNumber ? hoveredNumber.alt : steps[0].alt}
          className="annotation-img"
        />
        {steps.map((number, index) => {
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
      {steps.some((number) => number.description) && (
        <ol style={{ listStyleType: 'none' }}>
          {steps.map((number, index) => {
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

import AddBlocks0 from './img/AddBlocks0.png';
import AddBlocks from './img/AddBlocks.png';

<ImageAnnotation
steps={[
{
src: AddBlocks,
xPercent: 16,
yPercent: 38,
widthPercent: 37,
heightPercent: 6.5,
value: "1",
description: `Click the <code>+</code> button located next to an empty line.<br/> Alternatively, use the keyboard shortcut by typing <code>/</code> on a new empty line.`,
},
{
src: AddBlocks,
xPercent: 20,
yPercent: 46.5,
widthPercent: 30,
heightPercent: 10,
value: "2",
description: `Select the desired block from the menu that appears.`,
},
]}
alt="Custom Formula Example"
isOnlyOnHover
navigationButtons
firstSelectedByDefault
/>

*/
