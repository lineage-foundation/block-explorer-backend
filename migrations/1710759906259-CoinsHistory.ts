import { MigrationInterface, QueryRunner } from "typeorm";

export class CoinsHistory1710759906259 implements MigrationInterface {
  name = "CoinsHistory1710759906259";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "IX_ch_address_date" ON "coins_history" ("address", "date") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IX_ch_address_date"`);
  }
}
