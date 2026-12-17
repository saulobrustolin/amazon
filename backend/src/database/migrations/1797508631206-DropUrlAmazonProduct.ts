import type { MigrationInterface, QueryRunner } from "typeorm";

export class DropUrlAmazonProduct1797508631206 implements MigrationInterface {
    name = 'DropUrlAmazonProduct1797508631206'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "produtos" DROP COLUMN "amazon_url"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "produtos" ADD "amazon_url" text NOT NULL`);
    }

}
