const EMAIL_PATTERN = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
const WEBSITE_PATTERN = /^(?:https?:\/\/)?(?:localhost|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})(?::\d{1,5})?(?:[/?#][^\s]*)?$/i;
const UPI_ID_PATTERN = /^[A-Z0-9][A-Z0-9._-]{0,254}@[A-Z0-9][A-Z0-9.-]{0,63}$/i;
const AMOUNT_PATTERN = /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/;

export type QrContentType = 'Website' | 'Text' | 'Email' | 'Phone';

export function validateEmail(value: string): string | null {
  const email = value.trim();
  if (!email) return 'Enter an email address.';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Enter a valid email, such as name@example.com.';
  const [localPart, domain] = email.split('@');
  if (localPart.length > 64 || localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..') || domain.includes('..')) return 'Enter a valid email address.';
  return null;
}

export function validatePhone(value: string): string | null {
  const phone = value.trim();
  if (!phone) return 'Enter a phone number.';
  if (!/^\+?[\d\s().-]+$/.test(phone)) return 'Use digits and common phone separators only.';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15 || /^(\d)\1+$/.test(digits)) return 'Enter a phone number with 7 to 15 digits.';
  return null;
}

export function validateUpiId(value: string): string | null {
  const upiId = value.trim();
  if (!upiId) return 'Enter your UPI ID.';
  if (!UPI_ID_PATTERN.test(upiId) || upiId.includes('..') || upiId.endsWith('.')) {
    return 'Enter a valid UPI ID, such as name@bank.';
  }
  return null;
}

export function validateAmount(value: string): string | null {
  if (!value) return 'Enter an amount to receive.';
  if (!AMOUNT_PATTERN.test(value) || Number(value) <= 0) return 'Enter an amount greater than ₹0, with up to 2 decimal places.';
  return null;
}

export function validateQrContent(type: QrContentType, value: string): string | null {
  const content = value.trim();
  if (type === 'Email') return validateEmail(content);
  if (type === 'Phone') return validatePhone(content);
  if (type === 'Website') {
    if (!content) return 'Enter a website address.';
    if (!WEBSITE_PATTERN.test(content)) return 'Enter a valid website, such as https://example.com.';
    return null;
  }
  if (!content) return 'Enter some text for your QR code.';
  return null;
}
