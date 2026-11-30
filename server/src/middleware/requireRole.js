// Step 2 of protection: allow the request only if the signed-in account has one of the given roles.
// Must run after requireAuth, which is what sets request.user.
//
// Usage: router.get('/x', requireAuth, requireRole('admin'), handler)
export default function requireRole(...allowedRoles) {
  return function checkRole(request, response, next) {
    if (!request.user) {
      return response.status(401).json({ message: 'Sign-in is required.' });
    }
    if (!allowedRoles.includes(request.user.role)) {
      // 403 means "we know who you are, and you may not do this".
      return response.status(403).json({ message: 'Your account does not have access to this area.' });
    }
    return next();
  };
}
