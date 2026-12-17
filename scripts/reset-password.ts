/*
 * Sets a new password for an account, for when you are locked out and the app
 * has no "Forgot password?" flow yet.
 *
 *   npm run user:reset-password
 *
 * Asks for the account's email and the new password in the terminal. The
 * password is not shown as you type and is never printed or logged. Every
 * session for the account is signed out afterwards.
 *
 * Reads DATABASE_URL and BETTER_AUTH_SECRET from .env.local or .env.
 */
import { createInterface } from 'node:readline';
import { config } from 'dotenv';

// Same order as Next.js: .env.local (written by the Neon CLI) first, then .env.
config({ path: ['.env.local', '.env'], quiet: true });

const MIN = 8;
const MAX = 128;

/** Reads answers one line at a time; typed characters are hidden while `hidden` is on. */
function prompter() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator]();
  let hidden = false;
  // readline echoes what is typed through this method; skip it for passwords.
  const rlWithOutput = rl as unknown as { _writeToOutput: (s: string) => void };
  const write = rlWithOutput._writeToOutput.bind(rl);
  rlWithOutput._writeToOutput = (s: string) => {
    if (!hidden) write(s);
  };

  return {
    async ask(question: string, options: { hidden?: boolean } = {}) {
      process.stdout.write(question);
      hidden = !!options.hidden;
      const { value, done } = await lines.next();
      hidden = false;
      if (options.hidden) process.stdout.write('\n');
      if (done) throw new Error('No answer given');
      return String(value).trim();
    },
    close: () => rl.close(),
  };
}

async function main() {
  const prompt = prompter();
  try {
    const email = (await prompt.ask('Email of the account: ')).toLowerCase();
    if (!email) throw new Error('No email given');

    const password = await prompt.ask(`New password (${MIN}-${MAX} characters, hidden): `, {
      hidden: true,
    });
    if (password.length < MIN || password.length > MAX) {
      throw new Error(`The password must be ${MIN} to ${MAX} characters`);
    }
    const again = await prompt.ask('Type it again: ', { hidden: true });
    if (again !== password) throw new Error('The two passwords do not match');

    // Imported after .env is loaded, because these read process.env on first use.
    const { getAuth } = await import('../src/server/auth');
    const ctx = await getAuth().$context;

    const found = await ctx.internalAdapter.findUserByEmail(email, { includeAccounts: true });
    if (!found) throw new Error('No account uses that email');
    if (!found.accounts.some((a) => a.providerId === 'credential')) {
      throw new Error('That account does not sign in with a password');
    }

    // Hash it exactly the way sign-up and sign-in do.
    await ctx.internalAdapter.updatePassword(found.user.id, await ctx.password.hash(password));
    await ctx.internalAdapter.deleteUserSessions(found.user.id);

    console.log('Password changed. You have been signed out everywhere; sign in with the new one.');
  } finally {
    prompt.close();
  }
}

main().catch((error: Error) => {
  // Print the reason only, never connection strings or secrets.
  console.error(`Password not changed: ${error?.message}`);
  process.exit(1);
});
