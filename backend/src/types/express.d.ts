import type { UserRole } from "./auth.types";


export interface AuthUserPayload {
    id: number;
    role: UserRole;
    emai: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUserPayload;
        }
    }
}