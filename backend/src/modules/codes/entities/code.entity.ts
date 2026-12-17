import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

export enum StatusCode {
    WaitingAction = "AGUARDANDO_DESPACHO",
    Invalid = "INVALIDO",
    Pending = "PENDENTE",
    Processing = "PROCESSANDO",
    Validated = "VALIDADO",
    ValidatedWithoutCity = "VALIDADO_SEM_CIDADE",
}

@Entity('codigos')
@Index('ix_codigos_postagem_codigo_status_validade', ['code', 'post'], {
    where: `"status" = 'VALIDADO'::codigos_status_enum`
})
@Index('ix_codigos_sem_cidade', ['id', 'updatedAt'], {
    where: `"status" = 'VALIDADO_SEM_CIDADE'::codigos_status_enum`
})
@Index('ix_codigos_pendente', ['id'], {
    where: `"status" = 'PENDENTE'::codigos_status_enum`
})
@Index('ix_codigos_aguardando', ['id'], {
    where: `"status" = 'AGUARDANDO_DESPACHO'::codigos_status_enum`
})
@Index('ix_codigos_aguardando_sem_cidade', ['id'], {
    where: `"status" = 'AGUARDANDO_DESPACHO'::codigos_status_enum AND destino IS NULL`
})
export class Code {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 13, name: 'codigo' })
    code: string;

    @Column({ type: 'varchar', length: 255, name: 'destino', nullable: true })
    to: string | null;

    @Column({ type: 'date', name: 'postagem', nullable: true })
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