require('dotenv').config();
const { hashPassword } = require('./utils/auth');
const { create: createUser, findByEmail } = require('./models/User');

(async () => {
  const email = 'admin@cms.local';
  const existing = await findByEmail(email);
  if (!existing) {
    await createUser({ name: 'Admin', email, password: hashPassword('admin123'), role: 'admin' });
    console.log('Seeded admin: admin@cms.local / admin123');
  } else {
    console.log('Admin already exists');
  }
})().catch((e) => { console.error(e); process.exit(1); });
