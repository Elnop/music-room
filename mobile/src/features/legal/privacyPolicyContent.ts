import policyFile from '@/features/legal/locales/fr/privacyPolicy.json';
import type {
	PolicyBlock,
	PolicyFile,
	PolicyFileBlock,
	PolicyFileSpan,
	PolicySection,
	PolicySpan,
} from '@/features/legal/policyTypes';
import { CONTACT_EMAIL, CONTACT_MAILTO } from '@/shared/features/project-links/projectLinksConfig';

const contactLink = { link: CONTACT_EMAIL, url: CONTACT_MAILTO };

const policy: PolicyFile = policyFile;

function toSpan(span: PolicyFileSpan): PolicySpan {
	return typeof span === 'object' && 'contact' in span ? contactLink : span;
}

function toBlock(block: PolicyFileBlock): PolicyBlock {
	return 'list' in block
		? { list: block.list.map((item) => item.map(toSpan)) }
		: { paragraph: block.paragraph.map(toSpan) };
}

export const POLICY_UPDATED_AT = policy.updatedAt;

export const POLICY_INTRO: PolicySpan[] = policy.intro.map(toSpan);

export const POLICY_SECTIONS: PolicySection[] = policy.sections.map((section) => ({
	title: section.title,
	blocks: section.blocks.map(toBlock),
}));
