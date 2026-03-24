import { MigrationInterface, QueryRunner } from "typeorm";

export class Txn1713349131820 implements MigrationInterface {
  name = "Txn1713349131820";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD "coinbase" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "coinbase"`);
  }
}
