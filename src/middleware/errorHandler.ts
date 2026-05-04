import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
  console.error('Unhandled error:', err);
  const message = err.message || 'Internal Server Error';
  res.status(500).json({ success: false, error: message, code: 'SERVER_ERROR' });
};
