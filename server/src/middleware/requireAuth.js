import { findAccountById, verifyAccessToken } from '../services/customerAuthService.js';

// Verify the token, then load the account so role changes and deleted accounts take effect immediately.
export default async function requireAuth(request, response, next) {
  const authorizationHeader = request.headers.authorization;
  if (typeof authorizationHeader !== 'string' || !authorizationHeader.startsWith('Bearer ')) {
    return response.status(401).json({ message: 'Sign-in is required.' });
  }

  const tokenUser = verifyAccessToken(authorizationHeader.slice('Bearer '.length).trim());
  if (!tokenUser) {
    return response.status(401).json({ message: 'Your session is invalid or has expired. Please sign in again.' });
  }

  const account = await findAccountById(tokenUser.id);
  if (!account) {
    return response.status(401).json({ message: 'Your account is no longer available. Please sign in again.' });
  }

  request.user = {
    id: account._id.toString(),
    email: account.email,
    name: account.name,
    role: account.role,
  };
  return next();
}