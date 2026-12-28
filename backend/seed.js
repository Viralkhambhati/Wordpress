const { hashPassword } = require('./utils/auth');
const { create: createUser, findByEmail } = require('./models/User');

const email = 'admin@cms.local';
const existing = findByEmail(email);
if (!existing) {
  createUser({ name: 'Admin', email, password: hashPassword('admin123'), role: 'admin' });
  console.log('Seeded admin: admin@cms.local / admin123');
} else {
  console.log('Admin already exists');
}
