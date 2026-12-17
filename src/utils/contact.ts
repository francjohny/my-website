export const CONTACT_PREFILL_EVENT = "contact:prefill";

const PENDING_KEY = "contact:pending";

/**
 * Fills the contact form with a message. Returns false when the form isn't on this page; the message is then
 * kept until the form mounts, so the caller should navigate to /#contact.
 */
export function requestContact(message: string): boolean {
  if (document.getElementById("contact")) {
    window.dispatchEvent(new CustomEvent<string>(CONTACT_PREFILL_EVENT, { detail: message }));
    return true;
  }
  try {
    sessionStorage.setItem(PENDING_KEY, message);
  } catch {
    // Storage can be unavailable (e.g. blocked cookies); the visitor still lands on the form.
  }
  return false;
}

export function takePendingContact(): string | null {
  try {
    const message = sessionStorage.getItem(PENDING_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    return message;
  } catch {
    return null;
  }
}
