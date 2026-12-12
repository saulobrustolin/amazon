import { Role, User } from "../entities/user.entity.js";

export interface IUser {
    id: string;
    name: string;
    email: string;
    role: Role;
    createdAt: Date;
}

export function toUser(entity: User): IUser {
    return {
        id: entity.id,
        name: entity.name,
        email: entity.email,
        role: entity.role,
        createdAt: entity.createdAt
    };
}