import { fail } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Any other /api/v1 path: JSON 404 in the usual envelope instead of an HTML page. */
const notFound = () => fail(404, 'Not found');

export { notFound as GET, notFound as POST, notFound as PUT, notFound as PATCH, notFound as DELETE };
