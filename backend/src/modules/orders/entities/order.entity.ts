import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Product } from "../../products/entities/product.entity.js";
import { numericTransformer } from "../../../utils/utils.js";

@Entity('pedidos')
export class Order {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'date', name: 'data_envio' })
    submissionDate: string;

    @Column({ type: 'decimal', name: 'custo_centavos', precision: 10, scale: 2, transformer: numericTransformer })
    cost: number;

    @Column({ type: 'decimal', name: 'preco_centavos', precision: 10, scale: 2, transformer: numericTransformer })
    price: number;

    @Column({ type: 'decimal', name: 'comissao_bps', precision: 10, scale: 2, transformer: numericTransformer })
    comission: number;

    @Column({ type: 'text', name: 'fornecedor_url' })
    supplier: string;

    @Column({ type: 'text', name: 'codigo_rastreio' })
    code: string;

    @Column({ type: 'bool', name: 'codigo_atualizado', default: false })
    updatedCode: boolean;

    @Column({ type: 'text', name: 'cliente' })
    client: string;

    @Column({ type: 'text', name: 'pedido' })
    order: string;

    @Column({ type: 'date', name: 'entregue_em', nullable: true })
    deliveredOn: string | null;

    @CreateDateColumn({ name: 'criado_em' })
    createdAt: Date;
    
    @UpdateDateColumn({ name: 'atualizado_em' })
    updatedAt: Date;

    @ManyToOne(() => Product, p => p.orders)
    @JoinColumn({ name: 'product_id' })
    product: Product;
}