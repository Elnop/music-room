import { playlistLink, userLink } from '@/shared/features/share-links/shareLinks';

const ID = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';

describe('share link builders', () => {
	it('builds https links to the web app, which messaging apps make clickable', () => {
		expect(playlistLink(ID)).toBe(`https://elnop.github.io/music-room/playlist/${ID}`);
		expect(userLink(ID)).toBe(`https://elnop.github.io/music-room/user/${ID}`);
	});
});
