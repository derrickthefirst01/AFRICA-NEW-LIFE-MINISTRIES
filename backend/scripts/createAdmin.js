/* eslint-disable no-console */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const readline = require('readline/promises');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const USERNAME_RE = /^[a-z0-9._-]{3,40}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateInputs({ fullName, username, email, password }) {
  if (!fullName || fullName.trim().length < 2) throw new Error('Full name must be at least 2 characters.');
  if (!USERNAME_RE.test(username)) {
    throw new Error('Username must be 3–40 characters: letters, numbers, dots, dashes or underscores.');
  }
  if (!EMAIL_RE.test(email)) throw new Error('Please enter a valid email address.');
  if (!password || password.length < 10) throw new Error('Password must be at least 10 characters.');
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new Error('Password must contain at least one letter and one number.');
  }
}

function promptHidden(question) {
  if (!process.stdin.isTTY) {
    return Promise.reject(new Error('No interactive terminal available. Provide credentials via environment variables.'));
  }

  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    let password = '';

    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    const cleanup = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener('data', onData);
    };

    const onData = (chunk) => {
      const char = chunk.toString();

      if (char === '\n' || char === '\r' || char === '\u0004') {
        cleanup();
        stdout.write('\n');
        resolve(password);
        return;
      }

      if (char === '\u0003') {
        cleanup();
        stdout.write('\nCancelled.\n');
        process.exit(1);
      }

      if (char === '\b' || char === '\u007f') {
        if (password.length > 0) {
          password = password.slice(0, -1);
          stdout.write('\b \b');
        }
        return;
      }

      password += char;
      stdout.write('*');
    };

    stdin.on('data', onData);
  });
}

async function main() {
  let rl;
  let credentials = {
    fullName: process.env.ADMIN_FULL_NAME,
    username: process.env.ADMIN_USERNAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  };

  if (!credentials.fullName || !credentials.username || !credentials.email || !credentials.password) {
    if (!process.stdin.isTTY) {
      throw new Error(
        'Provide ADMIN_FULL_NAME, ADMIN_USERNAME, ADMIN_EMAIL and ADMIN_PASSWORD environment variables, or run this script in an interactive terminal.'
      );
    }

    console.log('Create the first Super Admin account for Africa New Life Ministries – Bugesera Branch.\n');

    rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    credentials = {
      fullName: (await rl.question('Full name: ')).trim(),
      username: (await rl.question('Username: ')).trim(),
      email: (await rl.question('Email: ')).trim().toLowerCase(),
      password: await promptHidden('Password (hidden, 10+ characters): '),
    };
    rl.close();
    rl = null;
  }

  credentials.fullName = String(credentials.fullName).trim();
  credentials.username = String(credentials.username).trim();
  credentials.email = String(credentials.email).trim().toLowerCase();

  validateInputs(credentials);

  await connectDB();

  const existing = await User.findOne({
    $or: [{ email: credentials.email }, { username: credentials.username }],
  });

  if (existing) {
    throw new Error('A user with that email or username already exists. Choose different credentials.');
  }

  const user = new User({
    fullName: credentials.fullName,
    username: credentials.username,
    email: credentials.email,
    role: 'super_admin',
    active: true,
  });

  await user.setPassword(credentials.password);
  await user.save();

  console.log('\nSuper Admin created successfully.');
  console.log(`  Name:     ${user.fullName}`);
  console.log(`  Username: ${user.username}`);
  console.log(`  Email:    ${user.email}`);
  console.log('\nSign in at http://localhost:5173/admin/login');
  console.log('Keep these credentials safe and change the password after your first sign-in.\n');
}

main()
  .catch((error) => {
    console.error(`\n[create-admin] ${error.message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close().catch(() => {});
  });
