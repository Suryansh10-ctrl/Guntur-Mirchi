/**
 * Initial Admin Account Seeder
 * Usage:
 *   ADMIN_SEED_EMAIL=owner@example.com ADMIN_SEED_PASSWORD=StrongPassword123! npm run seed:admin
 */
import { connectToDatabase } from '@/lib/db/connect';
import { UserModel } from '@/lib/db/models';
import { hashPassword } from '@/lib/auth/password';

async function main() {
  const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD;
  const name = process.env.ADMIN_SEED_NAME?.trim() || 'Administrator';

  if (!email || !password || password.length < 10) {
    console.error(
      'Set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD (min 10 chars) in your environment.'
    );
    process.exit(1);
  }

  const conn = await connectToDatabase();
  if (!conn) {
    console.error('MONGODB_URI is not configured.');
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  await UserModel.findOneAndUpdate(
    { email },
    { $set: { email, name, passwordHash, role: 'admin', active: true } },
    { upsert: true, new: true }
  );

  console.log(`Admin user ready for ${email}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
