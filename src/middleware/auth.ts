import type { Request, Response, NextFunction } from "express";

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      error: {
        message: "Missing or invalid authorization header",
        type: "authentication_error",
      },
    });
  }

  const apiKey = authorization.slice(7);

  if (apiKey !== process.env.GATEWAY_API_KEY) {
    return res.status(401).json({
      error: {
        message: "Invalid gateway API key",
        type: "authentication_error",
      },
    });
  }

  next();
}
