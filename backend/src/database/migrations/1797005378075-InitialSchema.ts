import type { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1797005378075 implements MigrationInterface {
    name = 'InitialSchema1797005378075'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."gastos_categoria_enum" AS ENUM('ferramenta')`);
        await queryRunner.query(`CREATE TYPE "public"."gastos_recorrencia_enum" AS ENUM('unico', 'diario', 'semanal', 'mensal', 'anual')`);
        await queryRunner.query(`CREATE TABLE "payments" ("id" SERIAL NOT NULL, "descricao" text NOT NULL, "categoria" "public"."gastos_categoria_enum" NOT NULL, "valor_centavos" decimal(10, 2) NOT NULL, "vencimento" date, "recorrencia" "public"."gastos_recorrencia_enum" NOT NULL DEFAULT 'mensal', "pago" boolean NOT NULL DEFAULT false, "observacoes" text, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_2b6965305b864a1ed8e6f6bf586" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."produtos_fornecedor_enum" AS ENUM('shopee', 'aliexpress')`);
        await queryRunner.query(`CREATE TABLE "produtos" ("id" SERIAL NOT NULL, "asin" character varying(10) NOT NULL, "nome" text NOT NULL, "amazon_url" text NOT NULL, "fornecedor_url" text NOT NULL, "fornecedor" "public"."produtos_fornecedor_enum" NOT NULL, "custo_centavos" decimal(10, 2) NOT NULL, "preco_centavos" decimal(10, 2) NOT NULL, "comissao_bps" decimal(10, 2) NOT NULL, "ativo" boolean NOT NULL DEFAULT true, "variacao" text, "unidades_por_venda" integer NOT NULL DEFAULT '1', "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a5d976312809192261ed96174f3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "pedidos" ("id" SERIAL NOT NULL, "nome" text NOT NULL, "data_envio" date NOT NULL, "custo_centavos" decimal(10, 2) NOT NULL, "preco_centavos" decimal(10,2) NOT NULL, "fornecedor_url" text NOT NULL, "codigo_rastreio" text NOT NULL, "codigo_atualizado" boolean NOT NULL DEFAULT false, "comissao_bps" decimal(10, 2) NOT NULL, "cliente" text NOT NULL, "pedido" text NOT NULL, "entregue_em" date, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), "product_id" integer NOT NULL DEFAULT '1' REFERENCES produtos (id), CONSTRAINT "PK_ebb5680ed29a24efdc586846725" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('admin', 'staff', 'employee')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(120) NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'employee', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP TABLE "pedidos"`);
        await queryRunner.query(`DROP TABLE "produtos"`);
        await queryRunner.query(`DROP TYPE "public"."produtos_fornecedor_enum"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP TYPE "public"."gastos_recorrencia_enum"`);
        await queryRunner.query(`DROP TYPE "public"."gastos_categoria_enum"`);
    }

}
