export const SITE_NAME = 'Farm Advisor AI';
export const SITE_URL = 'https://farmadvisorai.codingliquids.com';
export const CONTACT_URL = 'https://sagnikbhattacharya.com/contact';
export const COMMERCIAL_LICENSE_PATH = '/commercial-license';
export const COMMERCIAL_LICENSE_URL = `${SITE_URL}${COMMERCIAL_LICENSE_PATH}`;
export const LLMS_TXT_PATH = '/llms.txt';
export const LLMS_TXT_URL = `${SITE_URL}${LLMS_TXT_PATH}`;
export const LLMS_FULL_TXT_PATH = '/llms-full.txt';
export const LLMS_FULL_TXT_URL = `${SITE_URL}${LLMS_FULL_TXT_PATH}`;

/** Short id written to the shared usage records, so the sister sites can be told apart. */
export const SITE_ID = 'farm-advisor-ai';

/**
 * Public identifiers. These are meant to be visible in the page source; the
 * matching secrets live only in the Worker's secret store, never in this repo.
 *
 * The site key is empty in the "e2e" test mode, where the bot check is off.
 * That cannot weaken production: there the server refuses every feature call
 * that does not carry a pass it issued itself.
 */
export const TURNSTILE_SITE_KEY = import.meta.env.MODE === 'e2e' ? '' : '0x4AAAAAAGcUdv6jg0RMPY_j';
export const GA_MEASUREMENT_ID = 'G-90DGRJ5586';
