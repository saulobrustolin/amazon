import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Role, User } from '../users/entities/user.entity.js';
import { QueryFailedError, Repository } from 'typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { IUser, toUser } from '../users/mappers/user.mapper.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly repo: Repository<User>,
        private readonly passwordHasher: PasswordHasher,
    ) { }

    async findCredentials(email: string): Promise<User | null> {
        return await this.repo.findOneBy({ email });
    }

    async verify(dto: LoginUserDto): Promise<{ id: string }> {
        const found = await this.findCredentials(dto.email);

        const valid = await this.passwordHasher.verify(dto.password, found?.password);
        if (!valid || !found?.password) throw new UnauthorizedException("E-mail ou senha incorreto");

        if (this.passwordHasher.needsRehash(found.password)) {
            await this.repo.update(
                { id: found.id },
                { password: await this.passwordHasher.hash(dto.password) }
            );
        }

        return { id: found.id };
    }

    async create(
        dto: CreateUserDto
    ): Promise<IUser> {
        const email = dto.email.trim().normalize('NFC').toLowerCase();
        if (await this.repo.existsBy({ email })) {
            throw new ConflictException('E-mail já cadastrado');
        }

        try {
            const saved = await this.repo.save(
                this.repo.create({
                    name: dto.name,
                    email: dto.email,
                    password: await this.passwordHasher.hash(dto.password),
                    role: Role.EMPLOYEE
                }),
            );
            
            return toUser(saved);
        } catch (err) {
            if (err instanceof QueryFailedError && (err as any).code === '23505') {
                throw new ConflictException('E-mail já cadastrado');
            }
            throw err;
        }
    }
}
