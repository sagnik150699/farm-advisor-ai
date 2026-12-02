import { NotFoundContent } from '@/components/not-found-content';

/** Shown, with HTTP 404, for a one-part address that is not a language code (for example /nope). */
export default function NotFound() {
  return <NotFoundContent />;
}
