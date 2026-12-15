import { AuthenticationRegistry, SessionCookieProvider, SessionRecord } from "@nestjs/authentication";
import { User } from "../users/entities/user.entity.js";
import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";

export type AuthUser = Pick<User, 'id' | 'email' | 'role'>;

@Injectable()
export class SessionAuth extends SessionCookieProvider<AuthUser> {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate(session: SessionRecord): Promise<AuthUser | null> {
    return this.repo.findOne({
      where: { id: session.userId },
      select: { id: true, email: true, role: true, name: true, createdAt: true },
    });
  }
}