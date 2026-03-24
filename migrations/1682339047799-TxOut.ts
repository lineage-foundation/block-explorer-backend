import { MigrationInterface, QueryRunner } from "typeorm";

export class TxOut1682339047799 implements MigrationInterface {
  name = "TxOut1682339047799";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "tx_out" (
        "id" SERIAL NOT NULL, 
        "txId" integer NOT NULL, 
        "txHash" character varying NOT NULL, 
        "valueType" character varying NOT NULL, 
        "amount" numeric, 
        "locktime" character varying NOT NULL, 
        "drsBlockHash" character varying, 
        "scriptPublicKey" character varying NOT NULL,
        "itemMetadata" character varying,
        "n" integer NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(), 
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), 
        CONSTRAINT "PK_tx_out_id" PRIMARY KEY ("id"))
    `);

    await queryRunner.query(`
      ALTER TABLE "tx_out" 
      ADD CONSTRAINT "FK_tx_out_tx_hash_transaction_hash" 
        FOREIGN KEY ("txHash") 
        REFERENCES "transaction"("hash") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tx_out" DROP CONSTRAINT "FK_tx_out_tx_hash_transaction_hash"`,
    );
    await queryRunner.query(`DROP TABLE "tx_out"`);
  }
}
