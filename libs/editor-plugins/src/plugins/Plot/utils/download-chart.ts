import html2canvas from 'html2canvas';
import { poweredBy } from 'libs/ui/src/images';
import { slimBlockWidth } from 'libs/ui/src/styles/editor-layout';

export const handleExportSVGUsingHtml2Canvas = (elementId: string) => () => {
  const element = document.getElementById(elementId);
  if (!element) {
    return;
  }

  const targetElement = element.querySelector('.recharts-wrapper');
  if (!targetElement) {
    return;
  }

  const container = document.createElement('div');
  container.style.position = 'relative';
  container.style.width = `${slimBlockWidth}px`; // Set desired width here

  container.appendChild(targetElement.cloneNode(true));

  const poweredByImage = new Image();
  poweredByImage.src = poweredBy;
  poweredByImage.style.position = 'absolute';
  poweredByImage.style.top = '20px';
  poweredByImage.style.right = '20px';
  poweredByImage.style.width = '175px'; // Adjust size as needed
  poweredByImage.style.height = 'auto';
  container.appendChild(poweredByImage);

  document.body.appendChild(container);

  html2canvas(container, {
    width: 600, // Match the container width
    scale: 4, // Increase scale for better resolution (optional)
  }).then((canvas) => {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `decipad-${elementId.replace('#', '')}-1x.png`;
    link.click();

    document.body.removeChild(container);
  });
};
