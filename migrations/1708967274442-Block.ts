import { MigrationInterface, QueryRunner } from "typeorm";

export class Block1708967274442 implements MigrationInterface {
  name = "Block1708967274442";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "block" ADD "nonceAndMiningTxHash" jsonb`);
    await queryRunner.query(`ALTER TABLE "block" ADD "seed" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "block" DROP COLUMN "seed"`);
    await queryRunner.query(`ALTER TABLE "block" DROP COLUMN "nonceAndMiningTxHash"`);
  }
}
