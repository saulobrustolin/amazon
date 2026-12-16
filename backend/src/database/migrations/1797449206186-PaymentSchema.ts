import type { MigrationInterface, QueryRunner } from "typeorm";

export class PaymentSchema1797449206186 implements MigrationInterface {
    name = 'PaymentSchema1797449206186'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."payments_type_enum" AS ENUM('income', 'expense')`);
        await queryRunner.query(`ALTER TABLE "payments" ADD "type" "public"."payments_type_enum" NOT NULL DEFAULT 'expense'`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "payments_id_seq" OWNED BY "payments"."id"`);
        await queryRunner.query(`ALTER TABLE "payments" ALTER COLUMN "id" SET DEFAULT nextval('"payments_id_seq"')`);
        await queryRunner.query(`ALTER TYPE "public"."gastos_categoria_enum" RENAME TO "gastos_categoria_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."payments_categoria_enum" AS ENUM('ferramenta', 'entrada')`);
        await queryRunner.query(`ALTER TABLE "payments" ALTER COLUMN "categoria" TYPE "public"."payments_categoria_enum" USING "categoria"::"text"::"public"."payments_categoria_enum"`);
        await queryRunner.query(`DROP TYPE "public"."gastos_categoria_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."gastos_categoria_enum_old" AS ENUM('ferramenta', 'entrada')`);
        await queryRunner.query(`ALTER TABLE "payments" ALTER COLUMN "categoria" TYPE "public"."gastos_categoria_enum_old" USING "categoria"::"text"::"public"."gastos_categoria_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."payments_categoria_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."gastos_categoria_enum_old" RENAME TO "gastos_categoria_enum"`);
        await queryRunner.query(`ALTER TABLE "payments" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "payments_id_seq"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "type"`);
        await queryRunner.query(`DROP TYPE "public"."payments_type_enum"`);
    }

}
