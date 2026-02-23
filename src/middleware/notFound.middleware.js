// packages/backend/src/middleware/notFound.middleware.js

export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint no encontrado: ${req.method} ${req.originalUrl}`
  });
};
