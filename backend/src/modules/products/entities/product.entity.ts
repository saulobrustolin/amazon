import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

export enum Supplier {
    SHOPEE = 'shopee',
    ALIEXPRESS = 'aliexpress'
}

@Entity('produtos')
export class Product {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 10, name: 'asin' })
    asin: string;

    @Column({ type: 'text', name: 'nome' })
    name: string;

    @Column({ type: 'text', name: 'amazon_url' })
    urlAmazon: string;

    @Column({ type: 'text', name: 'fornecedor_url' })
    urlSupplier: string;

    @Column({ type: 'enum', enum: Supplier, name:'fornecedor' })
    supplier: Supplier;

    @Column({ type: 'integer', name: 'custo_centavos' })
    cost: number;

    @Column({ type: 'integer', name: 'preco_centavos' })
    price: number;

    @Column({ type: 'integer', name: 'comissao_bps' })
    comission: number;

    @Column({ type: 'integer', name: 'cpa_centavos', nullable: true })
    cpa: number | null;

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
}