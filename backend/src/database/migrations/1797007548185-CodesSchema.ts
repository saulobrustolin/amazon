import type { MigrationInterface, QueryRunner } from "typeorm";

export class CodesSchema1797007548185 implements MigrationInterface {
    name = 'CodesSchema1797007548185'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "estado_gerador" ("id" SERIAL NOT NULL, "prefixo_atual" integer NOT NULL, "ultimo_numero_gerado" integer NOT NULL, "prefixo_letras" character varying(2) NOT NULL, "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_9ab597eae976e6415c5e044d24c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."codigos_status_enum" AS ENUM('AGUARDANDO_DESPACHO', 'INVALIDO', 'PENDENTE', 'PROCESSANDO', 'VALIDADO')`);
        await queryRunner.query(`CREATE TABLE "codigos" ("id" SERIAL NOT NULL, "codigo" character varying(13) NOT NULL, "destino" character varying(255), "postagem" TIMESTAMP, "status" "public"."codigos_status_enum" NOT NULL DEFAULT 'PENDENTE', "tentativas_validacao" integer NOT NULL, "despacho_verificado_em" TIMESTAMP, "cidade_tentada_em" TIMESTAMP, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_e0a52950dd0aaa80e4a6ee77f1d" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "codigos"`);
        await queryRunner.query(`DROP TYPE "public"."codigos_status_enum"`);
        await queryRunner.query(`DROP TABLE "estado_gerador"`);
    }

}
