import { poweredBy } from 'libs/ui/src/images';

export const handleExportSVG = (selector: string) => () => {
  const svg = document.getElementById(selector)?.querySelector('svg');
  if (!svg) {
    return;
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svg);

  const svgBlob = new Blob([svgString], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const url = URL.createObjectURL(svgBlob);

  const image = new Image();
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
