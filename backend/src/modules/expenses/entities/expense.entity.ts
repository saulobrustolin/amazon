import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

export enum Recurrence {
    SINGLE = 'unico',
    DAILY = 'diario',
    WEEKLY = 'semanal',
    MONTHLY = 'mensal',
    YEARLY = 'anual'
}

export enum Category {
    FERRAMENTA = 'ferramenta'
}

@Entity('gastos')
export class Expense {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text', name: 'descricao' })
    description: string;

    @Column({
        type: 'enum',
        name: 'categoria',
        enum: Category
    })
    category: Category

    @Column({ type: 'decimal', name: 'valor_centavos' })
    value: number;

    @Column({ type: 'date', name: 'vencimento', nullable: true })
    maturity: string;

    @Column({
        type: 'enum',
        name: 'recorrencia',
        enum: Recurrence,
        default: Recurrence.MONTHLY
    })
    recurrence: Recurrence;

    @Column({ type: 'bool', name: 'pago', default: false })
    paid: boolean;

    @Column({ type: 'text', name: 'observacoes', nullable: true })
    obs: string;

    @CreateDateColumn({ name: 'criado_em' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'atualizado_em' })
    updatedAt: Date;
}