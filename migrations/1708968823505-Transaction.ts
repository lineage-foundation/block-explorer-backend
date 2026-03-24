import { MigrationInterface, QueryRunner } from "typeorm";

export class Transaction1708968823505 implements MigrationInterface {
  name = "Transaction1708968823505";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" ADD "fees" jsonb`);
    await queryRunner.query(`ALTER TABLE "transaction" ADD "druidInfo" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "druidInfo"`);
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "fees"`);
  }
}
