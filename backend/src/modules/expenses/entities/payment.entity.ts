import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { numericTransformer } from "../../../utils/utils.js";

export enum Recurrence {
    SINGLE = 'unico',
    DAILY = 'diario',
    WEEKLY = 'semanal',
    MONTHLY = 'mensal',
    YEARLY = 'anual'
}

export enum Category {
    FERRAMENTA = 'ferramenta',
    ENTRADA = 'entrada'
}

export enum Type {
    ENTRADA = 'income',
    SAIDA = 'expense'
}

@Entity('payments')
export class Payment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text', name: 'descricao' })
    description: string;

    @Column({
        type: 'enum',
        name: 'categoria',
        enum: Category
    })
    category: Category;

    @Column({ type: 'enum', name: 'type', enum: Type })
    type: Type;

    @Column({ type: 'decimal', name: 'valor_centavos', precision: 10, scale: 2, transformer: numericTransformer })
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