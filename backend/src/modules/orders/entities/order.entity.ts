import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('pedidos')
export class Order {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text', name: 'nome' })
    name: string;

    @Column({ type: 'date', name: 'data_envio' })
    submissionDate: string;

    @Column({ type: 'integer', name: 'custo_centavos' })
    cost: number;

    @Column({ type: 'integer', name: 'preco_centavos' })
    price: number;

    @Column({ type: 'integer', name: 'comissao_bps' })
    comission: number;

    @Column({ type: 'text', name: 'fornecedor_url' })
    supplier: string;

    @Column({ type: 'text', name: 'codigo_rastreio' })
    code: string;

    @Column({ type: 'bool', name: 'codigo_atualizado', default: false })
    updatedCode: boolean;

    @Column({ type: 'text', name: 'cliente' })
    client: string;

    @Column({ type: 'text', name: 'pedido_url' })
    urlOrder: string;

    @Column({ type: 'date', name: 'entregue_em', nullable: true })
    deliveredOn: string | null;

    @CreateDateColumn({ name: 'criado_em' })
    createdAt: Date;
    
    @UpdateDateColumn({ name: 'atualizado_em' })
    updatedAt: Date;
}