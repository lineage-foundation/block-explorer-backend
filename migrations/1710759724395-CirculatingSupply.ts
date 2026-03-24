import { MigrationInterface, QueryRunner } from "typeorm";

export class CirculatingSupply1710759724395 implements MigrationInterface {
  name = "CirculatingSupply1710759724395";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "circulating_supply" (
        "id" integer NOT NULL, 
        "circulatingSupply" numeric NOT NULL, 
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(), 
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), 
        CONSTRAINT "PK_1adf4d78b7ee9ef3a2e346d7022" PRIMARY KEY ("id"))
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "circulating_supply"`);
  }
}
