import { MigrationInterface, QueryRunner } from "typeorm";

export class TxOut1713345688965 implements MigrationInterface {
  name = "TxOut1713345688965";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tx_out" RENAME COLUMN "drsBlockHash" to "genesisHash"`);
    await queryRunner.query(`ALTER TABLE "tx_out" ALTER COLUMN "scriptPublicKey" DROP NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "tx_in_expanded" ALTER COLUMN "outScriptPublicKey" DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tx_in_expanded" ALTER COLUMN "outScriptPublicKey" SET NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "tx_out" ALTER COLUMN "scriptPublicKey" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "tx_out" RENAME COLUMN "genesisHash" to "drsBlockHash"`);
  }
}
