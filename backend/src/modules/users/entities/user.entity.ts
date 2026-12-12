import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum Role {
    ADMIN = 'admin',
    STAFF = 'staff',
    EMPLOYEE = 'employee'
};

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ length: 120 })
    name: string;

    @Column({ unique: true })
    email: string;

    @Column()
    password: string;

    @Column({
        type: "simple-enum",
        enum: Role,
        default: Role.EMPLOYEE
    })
    role: Role

    @CreateDateColumn()
    createdAt: Date;
}