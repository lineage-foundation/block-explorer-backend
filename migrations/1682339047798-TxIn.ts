import { MigrationInterface, QueryRunner } from "typeorm";

export class TxIn1682339047798 implements MigrationInterface {
  name = "TxIn1682339047798";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "tx_in" (
          "id" SERIAL NOT NULL, 
          "txId" integer NOT NULL, 
          "txHash" character varying NOT NULL, 
          "previousOutTxHash" character varying, 
          "previousOutTxN" integer, 
          "script_signature" jsonb NOT NULL, 
          "createdAt" TIMESTAMP NOT NULL DEFAULT now(), 
          "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), 
          CONSTRAINT "PK_tx_int_id" PRIMARY KEY ("id"))
    `);
    await queryRunner.query(`
      ALTER TABLE "tx_in" 
      ADD CONSTRAINT "FK_tx_in_tx_hash_transaction_hash" 
        FOREIGN KEY ("txHash") REFERENCES "transaction"("hash") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tx_in" DROP CONSTRAINT "FK_tx_in_tx_hash_transaction_hash"`,
    );
    await queryRunner.query(`DROP TABLE "tx_in"`);
  }
}
