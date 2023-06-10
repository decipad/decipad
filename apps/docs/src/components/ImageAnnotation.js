import React, { useState } from 'react';

const ImageAnnotation = ({ src, alt, numbers }) => {
  const [hoveredNumber, setHoveredNumber] = useState(null);
  const [hoveredListItem, setHoveredListItem] = useState(null);

  const handleNumberMouseEnter = (number) => {
    setHoveredNumber(number);
  };

  const handleNumberMouseLeave = () => {
    setHoveredNumber(null);
  };

  const handleListItemMouseEnter = (number) => {
    setHoveredListItem(number);
  };

  const handleListItemMouseLeave = () => {
    setHoveredListItem(null);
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
          marginBottom: '24px',
        }}
      >
        <img src={src} alt={alt} />
        {numbers.map((number, index) => {
          const isHovered =
            hoveredNumber === number || hoveredListItem === number;
          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                top: `${number.yPercent}%`,
                left: `${number.xPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
              data-number={number.value}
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
                {number.value}
              </div>
            </div>
          );
        })}
      </div>
      <ol
        style={{
          listStyleType: 'none',
        }}
      >
        {numbers.map((number, index) => {
          const isHovered =
            hoveredListItem === number || hoveredNumber === number;
          return (
            <li
              key={index}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                marginBottom: '10px',
                cursor: 'pointer',
              }}
              onMouseEnter={() => handleListItemMouseEnter(number)}
              onMouseLeave={handleListItemMouseLeave}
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
                onMouseEnter={() => handleNumberMouseEnter(number)}
                onMouseLeave={handleNumberMouseLeave}
              >
                {number.value}
              </div>
              <div dangerouslySetInnerHTML={{ __html: number.description }} />
            </li>
          );
        })}
      </ol>
      <style>{`
        @keyframes pulse {
          0% {
            box-shadow: none;
          }
          50% {
            box-shadow: 0 0 8px 8px rgba(0, 0, 0, 0.2);
          }
          100% {
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
};

export default ImageAnnotation;

/*
Example


import ImageAnnotation from '@site/src/components/ImageAnnotation';

<ImageAnnotation
src="http://localhost:3000/docs/img/thumbnails/thumbnail-first-notebook.png"
alt="Your Image"
numbers={[
{ xPercent: 50, yPercent: 25, value: 1, description: 'Description 1' },
{ xPercent: 70, yPercent: 10, value: 2, description: 'Description 2' },
{ xPercent: 20, yPercent: 10, value: 3, description: 'Description 3' },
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
