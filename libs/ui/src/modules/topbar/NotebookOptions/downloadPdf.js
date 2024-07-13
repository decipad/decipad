const WIDTH_MARGIN = 5;
const HEIGHT_MARGIN = 5;

let html2pdfAvailable = false;

function checkHtml2PdfAvailability() {
  if (typeof window.html2pdf !== 'undefined') {
    html2pdfAvailable = true;
    clearInterval(checkInterval);
  }
}

if (!window) {
  return;
}

const checkInterval = setInterval(checkHtml2PdfAvailability, 10000);

export const downloadPDF = async (nId) => {
  if (!html2pdfAvailable) {
    throw new Error('Failed to initiate html to pdf');
  }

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

    await window.html2pdf().set(opt).from(element).save();
  } catch (error) {
    throw new Error('Failed to generate pdf');
  }
};
