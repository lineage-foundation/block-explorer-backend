import { MigrationInterface, QueryRunner } from "typeorm";

export class CoinsHistory1683732933088 implements MigrationInterface {
  name = "CoinsHistory1683732933088";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "coins_history" (
        "id" SERIAL NOT NULL, 
        "address" character varying NOT NULL, 
        "date" TIMESTAMP NOT NULL, 
        "outIds" jsonb NOT NULL, 
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(), 
        CONSTRAINT "PK_9897d6a2737d66a58be7d790ee0" PRIMARY KEY ("id"))
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "coins_history"`);
  }
}
