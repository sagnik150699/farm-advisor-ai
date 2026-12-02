import { absoluteUrl, agentFrontMatter } from '@/lib/agent-search';
import { COMMERCIAL_LICENSE_PATH, SITE_NAME } from '@/lib/site';
import { buildLicenseMarkdown, buildLlmsFullTxt } from '@/lib/site-reference';
import { buildFaqMarkdown, FAQ_PATH, faqPage } from '@/lib/faq-content';
import { buildPrivacyMarkdown, PRIVACY_PATH, privacyPage } from '@/lib/privacy-content';

/**
 * Markdown twins of the HTML pages, for AI agents. Each starts with YAML front
 * matter that tells an agent how to search the site, and names the HTML page
 * as canonical so search engines do not treat the twin as duplicate content.
 */
function markdownResponse(
  markdown: string,
  meta: { title: string; description: string; canonicalPath: string }
): Response {
  const frontMatter = agentFrontMatter({ title: meta.title, description: meta.description });
  return new Response(frontMatter + markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: `<${absoluteUrl(meta.canonicalPath)}>; rel="canonical"`,
      Vary: 'Accept',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function homeMarkdownResponse(): Response {
  return markdownResponse(buildLlmsFullTxt(), {
    title: SITE_NAME,
    description: `What ${SITE_NAME} does, how to use it responsibly, and which AI and hosting it relies on.`,
    canonicalPath: '/',
  });
}

export function privacyMarkdownResponse(): Response {
  return markdownResponse(buildPrivacyMarkdown(), {
    title: privacyPage.title,
    description: privacyPage.description,
    canonicalPath: PRIVACY_PATH,
  });
}

export function faqMarkdownResponse(): Response {
  return markdownResponse(buildFaqMarkdown(), {
    title: faqPage.title,
    description: faqPage.description,
    canonicalPath: FAQ_PATH,
  });
}

export function licenseMarkdownResponse(): Response {
  return markdownResponse(buildLicenseMarkdown(), {
    title: `${SITE_NAME} Commercial Licensing`,
    description: `How organizations can license, deploy, white-label or integrate ${SITE_NAME}.`,
    canonicalPath: COMMERCIAL_LICENSE_PATH,
  });
}
