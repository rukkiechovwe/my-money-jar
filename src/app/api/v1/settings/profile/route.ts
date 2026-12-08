import { splitName } from '@/lib/names';
import { ok, withAuth } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** The signed-in user's profile. Everything comes from the session, nothing from the request. */
export const GET = withAuth(async ({ user }) => {
  const { firstName, lastName } = splitName(user.name);
  return ok(
    {
      uid: user.id,
      name: user.name,
      email: user.email,
      firstName,
      lastName,
      profilePhotoUrl: null,
    },
    'Profile fetched',
  );
});
