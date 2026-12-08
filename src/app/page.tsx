import { redirect } from 'next/navigation';

// Signed-in users are sent to /home by the middleware before reaching this.
export default function Root() {
  redirect('/login');
}
