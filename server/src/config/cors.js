export const allowedOrigins = new Set([
  'https://style-fit-frontend.vercel.app',
  'https://style-fit-mu.vercel.app',
]);

export const corsOptions = {
  origin(origin, callback) {
    callback(null, origin ? allowedOrigins.has(origin) && origin : false);
  },
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
