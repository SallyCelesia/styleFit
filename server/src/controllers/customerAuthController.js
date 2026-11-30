import {
  createAccessToken, createCustomer, doesCustomerPasswordMatch, findAccountByEmail,
  hashCustomerPassword, isJwtConfigured,
} from '../services/customerAuthService.js';

// Shape the account for the client. Never includes the password hash or any other stored field.
function publicAccount(account) {
  return { id: account._id.toString(), name: account.name, email: account.email, role: account.role };
}

// Same rules the registration form shows: at most 6 characters, one uppercase letter, one symbol.
// The server checks them again because anyone can call the API without using the form.
function isValidCustomerPassword(password) {
  return password.length <= 6 && /[A-Z]/.test(password) && /[^A-Za-z0-9]/.test(password);
}

export async function registerCustomer(request, response) {
  const { name, email, password } = request.body ?? {};
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string'
    || !name.trim() || !email.trim() || !password) {
    return response.status(400).json({ message: 'Name, email and password are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return response.status(400).json({ message: 'Please enter a valid email address.' });
  }
  if (!isValidCustomerPassword(password)) {
    return response.status(400).json({ message: 'Password must be 6 characters or fewer and include at least one symbol and one uppercase letter.' });
  }
  if (!isJwtConfigured()) {
    return response.status(503).json({ message: 'Sign-in is not configured on the server.' });
  }
  const existingAccount = await findAccountByEmail(email);
  if (existingAccount) {
    return response.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
  }
  const account = await createCustomer({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: await hashCustomerPassword(password),
  });
  return response.status(201).json({
    message: 'Account created.',
    data: { token: createAccessToken(account), tokenType: 'Bearer', expiresIn: '8h', user: publicAccount(account) },
  });
}

async function login(request, response, requiredRole) {
  const { email, password } = request.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return response.status(400).json({ message: 'A valid email and password are required.' });
  }
  if (!isJwtConfigured()) {
    return response.status(503).json({ message: 'Sign-in is not configured on the server.' });
  }
  const account = await findAccountByEmail(email);
  const passwordMatches = account && await doesCustomerPasswordMatch(password, account.passwordHash);
  // Same message for an unknown email and a wrong password, so the response doesn't reveal which accounts exist.
  if (!passwordMatches) return response.status(401).json({ message: 'Email or password is incorrect.' });
  if (requiredRole && account.role !== requiredRole) {
    return response.status(403).json({ message: 'Your account does not have access to this area.' });
  }
  return response.status(200).json({
    message: 'Sign-in successful.',
    data: { token: createAccessToken(account), tokenType: 'Bearer', expiresIn: '8h', user: publicAccount(account) },
  });
}

export function loginCustomer(request, response) {
  return login(request, response);
}

export function loginAdmin(request, response) {
  return login(request, response, 'admin');
}

// Returns the signed-in user, from the token that requireAuth already verified.
export function getSession(request, response) {
  return response.status(200).json({ data: { user: request.user } });
}
