import { getAllCollections } from '../services/collectionService.js';
import { getAllDresses } from '../services/dressService.js';
import { getAllFittingSessions } from '../services/fittingSessionService.js';
// There is no separate admin sign-in. Admins use the shared /api/auth/login, and requireRole('admin')
// on the admin routes is what keeps customers out.

export async function getAdminOverview(request, response) {
  const [collections, dresses, fittingSessions] = await Promise.all([
    getAllCollections(),
    getAllDresses(),
    getAllFittingSessions(),
  ]);

  return response.status(200).json({
    data: {
      signedInAs: request.user.email,
      totals: {
        collections: collections.length,
        dresses: dresses.length,
        fittingSessions: fittingSessions.length,
      },
    },
  });
}