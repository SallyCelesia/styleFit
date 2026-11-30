import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Customer from '../models/Customer.js';

// Customers and admins share one collection. The role field decides what an account may do.
export async function findAccountByEmail(email) {
  return Customer.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
}

export async function findAccountById(id) {
  if (!id) return null;
  return Customer.findById(id).select('name email role');
}

export async function doesCustomerPasswordMatch(password, hash) {
  return bcrypt.compare(password, hash);
}

export function isJwtConfigured() {
  return Boolean(process.env.JWT_SECRET);
}

// The token carries the role, so each request can be checked without a database lookup.
export function createAccessToken(account) {
  return jwt.sign({ role: account.role, email: account.email, name: account.name }, process.env.JWT_SECRET, {
    subject: account._id.toString(), algorithm: 'HS256', expiresIn: '8h',
  });
}

// Same cost factor the seed script and admin sign-in use.
const BCRYPT_ROUNDS = 12;

// Only the bcrypt hash is ever stored; the plain password is discarded after this.
export async function hashCustomerPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

// Public sign-up always creates a 'customer'. The role is set here, not taken from the request,
// so nobody can register themselves as an admin.
export async function createCustomer({ name, email, passwordHash }) {
  return Customer.create({ name, email, passwordHash, role: 'customer' });
}

const ALLOWED_ROLES = ['customer', 'admin'];

// Returns who is signed in, or null if the token is missing, forged, expired, or has an unknown role.
export function verifyAccessToken(token) {
  if (!process.env.JWT_SECRET) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!ALLOWED_ROLES.includes(payload.role) || !payload.sub || !payload.email) return null;
    return { id: payload.sub, email: payload.email, name: payload.name ?? '', role: payload.role };
  } catch {
    return null;
  }
}
