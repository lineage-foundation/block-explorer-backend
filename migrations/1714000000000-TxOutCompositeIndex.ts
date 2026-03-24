import { MigrationInterface, QueryRunner } from "typeorm";

export class TxOutCompositeIndex1714000000000 implements MigrationInterface {
  name = "TxOutCompositeIndex1714000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "IX_tx_out_txHash_n" ON "tx_out" ("txHash", "n")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IX_tx_out_txHash_n"`);
  }
}


