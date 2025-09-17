import twilio from 'twilio';

const sid = process.env.TWILIO_SID;
const tok = process.env.TWILIO_TOKEN;
const from = process.env.TWILIO_FROM;
let client = null;

if (sid && tok) client = twilio(sid, tok);

export async function sendSMS(to, body) {
  if (!client || !from || !to) return;
  try { await client.messages.create({ from, to, body }); }
  catch (e) { console.warn('SMS failed:', e.message); }
}
