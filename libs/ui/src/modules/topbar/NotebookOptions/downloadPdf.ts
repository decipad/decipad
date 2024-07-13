// @ts-ignore
import html2pdf from 'html2pdf.js';

const WIDTH_MARGIN = 5;
const HEIGHT_MARGIN = 5;

export const downloadPDF = async (nId: string) => {
  const element = document.getElementById('overflowing-editor');
  if (!element) {
    throw new Error('Failed to download pdf');
  }
  const fileName = `pdf-${nId}-${new Date().toLocaleDateString('de-DE')}.pdf`;

  try {
    const opt = {
      margin: [HEIGHT_MARGIN, WIDTH_MARGIN],
      filename: fileName,
      image: { type: 'png', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        scrollY: -window.scrollY,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    await html2pdf().set(opt).from(element).save();
  } catch (error) {
    throw new Error('Failed to generate pdf');
  }
};
