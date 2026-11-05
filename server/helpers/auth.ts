import type {IUser} from "../models/user";

type User = Omit<IUser, 'password'> & {
    id: string;
}

export const toPublicUser = (user:User) => {
    return {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        surname: user.surname,
        role: user.role,
    };
}