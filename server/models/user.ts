import {Schema, model, InferSchemaType} from 'mongoose'

const userSchema = new Schema(
    {
        email: {type: String, required: true, unique: true},
        username: {type: String, required: true, unique: true},
        name: {type: String, required: true},
        surname: {type: String, required: true},
        passwordHash: {type: String, required: true, select: false},
        role: {type: String, enum: ['user', 'admin'], required: true, default: 'user'},
    },
    {timestamps: true},
)

export type IUser = InferSchemaType<typeof userSchema>;
export const User = model('User', userSchema);