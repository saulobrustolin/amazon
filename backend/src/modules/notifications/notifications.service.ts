import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity.js';
import { Repository } from 'typeorm';
import { paginate, Paginated, PaginationQueryDto } from '../../utils/pagination.js';
import { INotification, toNotification } from './mappers/notification.mapper.js';

@Injectable()
export class NotificationsService {
    constructor(
        @InjectRepository(Notification)
        private readonly repo: Repository<Notification>
    ) { }

    async findAll(pagination: PaginationQueryDto): Promise<Paginated<INotification>> {
        const result = await this.repo.findAndCount({
            skip: pagination.skip,
            take: pagination.limit,
            order: {
                read: 'DESC',
                createdAt: 'DESC',
                id: 'DESC'
            },
            relations: { order: true }
        });

        return paginate(result, pagination, toNotification);
    }

    async notificationReaded(id: string): Promise<void> {
        const result = await this.repo.findOneBy({ id });
        if (!result) return;

        result.read = true;

        await this.repo.save(result);
    }
}
