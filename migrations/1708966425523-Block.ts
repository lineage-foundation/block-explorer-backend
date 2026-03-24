import { MigrationInterface, QueryRunner } from "typeorm";

export class Block1708966425523 implements MigrationInterface {
  name = "Block1708966425523";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "block" ADD "nbTx" integer DEFAULT 0`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "block" DROP COLUMN "nbTx"`);
  }
}
