import express from 'express';
import cors from 'cors';
import dressRoutes from './routes/dressRoutes.js';
import collectionRoutes from './routes/collectionRoutes.js';
import sizeRoutes from './routes/sizeRoutes.js';
import fittingSessionRoutes from './routes/fittingSessionRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import customerAuthRoutes from './routes/customerAuthRoutes.js';
import designRequestRoutes, { adminDesignRequestRoutes } from './routes/designRequestRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import outfitComponentRoutes from './routes/outfitComponentRoutes.js';
import publicOutfitComponentRoutes from './routes/publicOutfitComponentRoutes.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

// Middleware runs before routes. JSON middleware lets routes read request.body.
const corsOptions = {
  origin: 'https://style-fit-frontend.vercel.app',
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());

app.get('/api/health', (request, response) => {
  response.status(200).json({ message: 'StyleFit API is running.' });
});

// Each module has its own router and controller/service/data files.
app.use('/api/collections', collectionRoutes);
app.use('/api/dresses', dressRoutes);
app.use('/api/sizes', sizeRoutes);
app.use('/api/fitting-sessions', fittingSessionRoutes);
app.use('/api/admin', adminDesignRequestRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/components', outfitComponentRoutes);
app.use('/api/components', publicOutfitComponentRoutes);
app.use('/api/auth', customerAuthRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/design-requests', designRequestRoutes);

// Unknown URLs get a JSON 404. Errors from async route handlers reach this handler.
app.use(notFound);
app.use(errorHandler);

export default app;

