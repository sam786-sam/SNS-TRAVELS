import QRCode from 'qrcode';

export function buildUpiUri({ vpa, name, amount, note }) {
  const params = new URLSearchParams({
    pa: vpa,
    pn: name || 'SNS Travels',
    am: String(amount || 0),
    cu: 'INR'
  });
  if (note) params.set('tn', note);
  return `upi://pay?${params.toString()}`;
}

export async function generateQrDataUrl(text) {
  return QRCode.toDataURL(text, { margin: 1, scale: 6 });
}
