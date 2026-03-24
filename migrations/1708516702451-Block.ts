import { MigrationInterface, QueryRunner } from "typeorm";

export class Block1708516702451 implements MigrationInterface {
  name = "Block1708516702451";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "block" ADD "merkleRootHash" character varying`);
    await queryRunner.query(`ALTER TABLE "block" ADD "bits" bigint`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "block" DROP COLUMN "bits"`);
    await queryRunner.query(`ALTER TABLE "block" DROP COLUMN "merkleRootHash"`);
  }
}
