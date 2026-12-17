import type { MigrationInterface, QueryRunner } from "typeorm";

export class CodesSchema1797007548185 implements MigrationInterface {
    name = 'CodesSchema1797007548185'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "estado_gerador" ("id" SERIAL NOT NULL, "prefixo_atual" integer NOT NULL, "ultimo_numero_gerado" integer NOT NULL, "prefixo_letras" character varying(2) NOT NULL, "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_9ab597eae976e6415c5e044d24c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."codigos_status_enum" AS ENUM('AGUARDANDO_DESPACHO', 'INVALIDO', 'PENDENTE', 'PROCESSANDO', 'VALIDADO', 'VALIDADO_SEM_CIDADE')`);
        await queryRunner.query(`CREATE TABLE "codigos" ("id" SERIAL NOT NULL, "codigo" character varying(13) NOT NULL, "destino" character varying(255), "postagem" DATE, "status" "public"."codigos_status_enum" NOT NULL DEFAULT 'PENDENTE', "tentativas_validacao" integer NOT NULL, "despacho_verificado_em" TIMESTAMP, "cidade_tentada_em" TIMESTAMP, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_e0a52950dd0aaa80e4a6ee77f1d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "ix_codigos_postagem_codigo_status_validade" ON "codigos" USING btree ("codigo", "postagem") WHERE (status = 'VALIDADO'::codigos_status_enum)`);
        await queryRunner.query(`CREATE INDEX "ix_codigos_sem_cidade" ON "codigos" USING btree ("atualizado_em", "id") WHERE (status = 'VALIDADO_SEM_CIDADE'::codigos_status_enum)`);
        await queryRunner.query(`CREATE INDEX "ix_codigos_pendente" ON "codigos" USING btree ("id") WHERE (status = 'PENDENTE'::codigos_status_enum)`);
        await queryRunner.query(`CREATE INDEX "ix_codigos_aguardando" ON "codigos" USING btree ("id") WHERE (status = 'AGUARDANDO_DESPACHO'::codigos_status_enum)`);
        await queryRunner.query(`CREATE INDEX "ix_codigos_aguardando_sem_cidade" ON "codigos" USING btree ("id") WHERE ((status = 'AGUARDANDO_DESPACHO'::codigos_status_enum) AND (destino IS NULL))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."ix_codigos_aguardando_sem_cidade"`);
        await queryRunner.query(`DROP INDEX "public"."ix_codigos_aguardando"`);
        await queryRunner.query(`DROP INDEX "public"."ix_codigos_pendente"`);
        await queryRunner.query(`DROP INDEX "public"."ix_codigos_sem_cidade"`);
        await queryRunner.query(`DROP INDEX "public"."ix_codigos_postagem_codigo_status_validade"`);
        await queryRunner.query(`DROP TABLE "codigos"`);
        await queryRunner.query(`DROP TYPE "public"."codigos_status_enum"`);
        await queryRunner.query(`DROP TABLE "estado_gerador"`);
    }

}
