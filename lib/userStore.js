const fs = require('fs');
const path = require('path');

// On Vercel serverless, only /tmp is writable. Locally we use ./data
const isServerless = !!process.env.VERCEL;
const DATA_DIR = isServerless ? '/tmp' : path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'users.json');

function ensureDB() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

function readUsers() {
  ensureDB();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    return [];
  }
}

function writeUsers(users) {
  ensureDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

function findUserByEmail(email) {
  return readUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

function findUserById(id) {
  return readUsers().find((u) => u.id === id);
}

function createUser({ name, email, passwordHash }) {
  const users = readUsers();
  const newUser = {
    id: Date.now().toString(),
    name,
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  writeUsers(users);
  return newUser;
}

// strips sensitive fields before sending user data to the client
function toPublicUser(user) {
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

module.exports = { readUsers, writeUsers, findUserByEmail, findUserById, createUser, toPublicUser };
