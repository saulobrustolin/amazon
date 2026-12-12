import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('estado_gerador')
export class StateGenerator {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'integer', name: 'prefixo_atual' })
    prefix: number;

    @Column({ type: 'integer', name: 'ultimo_numero_gerado' })
    lastNumberGenerated: number;

    @Column({ type: 'varchar', length: 2, name: 'prefixo_letras' })
    prefixWord: string;

    @UpdateDateColumn({ name: 'atualizado_em' })
    updatedAt: Date;
}