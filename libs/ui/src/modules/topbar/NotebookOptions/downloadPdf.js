import html2pdf from 'html2pdf.js';

const WIDTH_MARGIN = 5;
const HEIGHT_MARGIN = 5;

export const downloadPDF = async (nId, toast) => {
  const element = document.getElementById('overflowing-editor');
  if (!element) {
    toast('Failed to download pdf', 'warning');
    return;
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
    toast('Failed to generate pdf', 'error');
  }
};
