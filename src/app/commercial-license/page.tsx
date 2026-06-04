import type { Metadata } from 'next';

import { defaultLanguage } from '@/lib/i18n';
import {
  buildLicenseMetadata,
  CommercialLicenseContent,
} from './license-content';

export const metadata: Metadata = buildLicenseMetadata(defaultLanguage);

export default function CommercialLicensePage() {
  return <CommercialLicenseContent lang={defaultLanguage} />;
}
