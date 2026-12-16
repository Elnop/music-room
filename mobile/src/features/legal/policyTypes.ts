export type PolicySpan =
	string | { bold: string } | { code: string } | { link: string; url: string };

export type PolicyBlock = { paragraph: PolicySpan[] } | { list: PolicySpan[][] };

export type PolicySection = {
	title: string;
	blocks: PolicyBlock[];
};

export type PolicyFileSpan = PolicySpan | { contact: boolean };

export type PolicyFileBlock = { paragraph: PolicyFileSpan[] } | { list: PolicyFileSpan[][] };

export type PolicyFile = {
	updatedAt: string;
	intro: PolicyFileSpan[];
	sections: { title: string; blocks: PolicyFileBlock[] }[];
};
