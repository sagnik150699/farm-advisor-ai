import { permanentRedirect } from 'next/navigation';
import { SITE_URL } from '@/lib/site';

export default function NotFound() {
  permanentRedirect(SITE_URL);
}
