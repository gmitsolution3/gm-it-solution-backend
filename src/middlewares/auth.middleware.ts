import { NextFunction, Request, Response } from "express";
import { AuthUser, getAuth } from "../config/auth";

const dynamicImport = new Function(
  "specifier",
  "return import(specifier)",
) as <T = any>(specifier: string) => Promise<T>;

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const [{ fromNodeHeaders }, auth] = await Promise.all([
      dynamicImport("better-auth/node"),
      getAuth(),
    ]);

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session?.user) {
      return res.status(401).json({
        success: false,
        statusCode: 401,
        message: "Authentication required",
      });
    }

    if ((session.user as { banned?: boolean }).banned) {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        message: "Your account has been suspended by an administrator",
      });
    }

    req.user = session.user as AuthUser;

    next();
  } catch (error) {
    next(error);
  }
};
