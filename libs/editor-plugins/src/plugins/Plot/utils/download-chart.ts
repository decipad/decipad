import html2canvas from 'html2canvas';
import { poweredBy } from 'libs/ui/src/images';
import { slimBlockWidth } from 'libs/ui/src/styles/editor-layout';

export const handleExportSVGToPng = (selector: string) => () => {
  const svg = document.getElementById(selector)?.querySelector('svg');

  if (!svg) {
    return;
  }

  const foreignObjects = svg.querySelectorAll('foreignObject');
  foreignObjects.forEach((foreignObject) => foreignObject.remove());

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svg);

  const svgBlob = new Blob([svgString], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const url = URL.createObjectURL(svgBlob);

  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    const canvas = document.createElement('canvas');
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    const scaleFactor = 4;
    canvas.width = width * scaleFactor;
    canvas.height = height * scaleFactor;
    const context = canvas.getContext('2d');

    if (!context) {
      return;
    }

    context.scale(scaleFactor, scaleFactor);

    context.fillStyle = 'white';
    context.fillRect(0, 0, width, height);

    context.drawImage(image, 0, 0, svg.clientWidth, svg.clientHeight);

    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.onload = () => {
      const logoPadding = 20;
      const logoWidth = canvas.width / scaleFactor;
      const logoHeight = (logo.height / logo.width) * logoWidth;
      const logoX = width - logoWidth / scaleFactor - logoPadding;
      const logoY = logoPadding;

      context.drawImage(
        logo,
        logoX,
        logoY,
        logoWidth / scaleFactor,
        logoHeight / scaleFactor
      );

      const pngImage = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.download = `decipad-${selector.replace('#', '')}-${scaleFactor}x.png`;
      a.href = pngImage;
      a.click();

      URL.revokeObjectURL(url);
    };

    logo.src = poweredBy;
  };
  image.src = url;
};

export const handleExportSVGtoPngWithHtml2CanvasPartial =
  (selector: string) => () => {
    const container = document.getElementById(selector);
    if (!container) {
      return;
    }

    const wrapper = container.querySelector('.recharts-wrapper') as HTMLElement;
    if (!wrapper) {
      return;
    }

    html2canvas(wrapper).then((canvas) => {
      const context = canvas.getContext('2d');
      const { width, height } = canvas;

      if (!context) {
        return;
      }

      const logo = new Image();
      logo.crossOrigin = 'anonymous';
      logo.onload = () => {
        const logoPadding = 20;
        const logoWidth = width / 5;
        const logoHeight = (logo.height / logo.width) * logoWidth;
        const logoX = width - logoWidth - logoPadding;
        const logoY = height - logoHeight - logoPadding;

        context.drawImage(logo, logoX, logoY, logoWidth, logoHeight);

        const pngImage = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.download = `decipad-${selector.replace('#', '')}-1x.png`;
        a.href = pngImage;
        a.click();
      };
      logo.src = poweredBy;
    });
  };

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
