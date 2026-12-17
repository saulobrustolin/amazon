import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Order } from "../../orders/entities/order.entity.js";
import { numericTransformer } from "../../../utils/utils.js";

export enum Supplier {
    SHOPEE = 'shopee',
    ALIEXPRESS = 'aliexpress'
}

@Index('ix_produtos_id', ['id'])
@Index('ix_produtos_criado_em', ['createdAt'])
@Entity('produtos')
export class Product {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 10, name: 'asin' })
    asin: string;

    @Column({ type: 'text', name: 'nome' })
    name: string;

    @Column({ type: 'text', name: 'fornecedor_url' })
    urlSupplier: string;

    @Column({ type: 'enum', enum: Supplier, name:'fornecedor' })
    supplier: Supplier;

    @Column({ type: 'decimal', name: 'custo_centavos', precision: 10, scale: 2, transformer: numericTransformer })
    cost: number;

    @Column({ type: 'decimal', name: 'preco_centavos', precision: 10, scale: 2, transformer: numericTransformer })
    price: number;

    @Column({ type: 'decimal', name: 'comissao_bps', precision: 10, scale: 2, transformer: numericTransformer })
    comission: number;

    @Column({ type: 'bool', name: 'ativo', default: true })
    isActive: boolean;

    @Column({ type: 'text', name: 'variacao', nullable: true })
    variations: string | null;

    @Column({ type: 'integer', name: 'unidades_por_venda', default: 1 })
    unit: number;

    @CreateDateColumn({ name: 'criado_em' })
    createdAt: Date;
        
    @UpdateDateColumn({ name: 'atualizado_em' })
    updatedAt: Date;

    @OneToMany(() => Order, o => o.product)
    orders: Order[]
}