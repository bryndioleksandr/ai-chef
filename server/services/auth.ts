import {User} from "../models/user";
import {RegisterInput, LoginInput} from "../schemas/auth";
import {ConflictError, ForbiddenError, NotFoundError} from "../utils/AppError";
import bcrypt from 'bcrypt';
import {toPublicUser} from "../helpers/auth";

export const register = async ({password, ...data}: RegisterInput) => {
    const emailExists = await User.exists({email: data.email});
    const usernameExists = await User.exists({username: data.username})

    if (emailExists) throw new ConflictError('User with this email already exists', 'EMAIL_EXISTS');
    if (usernameExists) throw new ConflictError('User with this username already exists', 'USERNAME_EXISTS');

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await User.create({...data, passwordHash});
    return toPublicUser(user);
}

export const login = async ({usernameOrEmail, password}: LoginInput) => {
    const user = await User.findOne({$or: [{email: usernameOrEmail}, {username: usernameOrEmail}]}).select('+passwordHash');
    if (!user) throw new NotFoundError('User is not found', 'NOT_FOUND');

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );
    if (isPasswordValid) {
        return toPublicUser(user);
    } else {
        throw new ForbiddenError('Incorrect login data', 'INCORRECT_DATA');
    }
}

export const me = async (id: string) => {
    // passwordHash is select:false, so it's not loaded here
    const user = await User.findById(id);
    if (!user) throw new NotFoundError('User is not found', 'NOT_FOUND');

    return toPublicUser(user);
}