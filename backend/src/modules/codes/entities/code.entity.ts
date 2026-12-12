import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

export enum StatusCode {
    WaitingAction = "AGUARDANDO_DESPACHO",
    Invalid = "INVALIDO",
    Pending = "PENDENTE",
    Processing = "PROCESSANDO",
    Validated = "VALIDADO",
}

@Entity('codigos')
export class Code {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 13, name: 'codigo' })
    code: string;

    @Column({ type: 'varchar', length: 255, name: 'destino', nullable: true })
    to: string | null;

    @Column({ type: 'timestamp', name: 'postagem', nullable: true })
    post: Date | null;

    @Column({ type: 'enum', enum: StatusCode, default: StatusCode.Pending })
    status: StatusCode;

    @Column({ type: 'integer', name: 'tentativas_validacao' })
    validationAttempts: number;

    @Column({ type: 'timestamp', name: 'despacho_verificado_em', nullable: true })
    dispatchVerifiedIn: Date | null;

    @Column({ type: 'timestamp', name: 'cidade_tentada_em', nullable: true })
    cityAttemptedIn: Date | null;

    @CreateDateColumn({ name: 'criado_em' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'atualizado_em' })
    updatedAt: Date;
}