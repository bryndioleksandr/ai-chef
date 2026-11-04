declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                usernameOrEmail: string;
                role: 'user' | 'admin';
            };
        }
    }
}

export {};