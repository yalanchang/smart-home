import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const response: ApiResponse = {
    success: false,
    error: err.message || '伺服器內部錯誤',
  };
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }
  res.status(statusCode).json(response);
};

export const notFound = (_req: Request, res: Response): void => {
  res.status(404).json({ success: false, error: '找不到該路由' });
};