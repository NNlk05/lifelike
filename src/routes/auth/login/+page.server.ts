import type { PageServerLoad } from './$types';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';

export const load: PageServerLoad = async () => {
	return { emailAuthEnabled };
};
