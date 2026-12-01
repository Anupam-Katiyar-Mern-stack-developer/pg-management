import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthUserPayload } from "../../types/express";

export const verifyToken = (
    req: Request,
    res: Response,
    next: NextFunction
): Response | void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Unauthorized:Token missing. " })
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        return res.status(500).json({ message: "Server configration error." })

    }

    try {
        const decoded = jwt.verify(token, secret) as AuthUserPayload;
        req.user = {
            id: decoded.id,
            role: decoded.role,
            email: decoded.email,
        };
        return next();

    } catch (error) {

        return res.status(401).json({ message: 'Unauthorized: Invalid or expired token.' });

    }
}