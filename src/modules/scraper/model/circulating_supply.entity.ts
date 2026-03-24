import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class CirculatingSupply {
  @PrimaryColumn()
  id: number;

  @Column({ type: "numeric" })
  circulatingSupply: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
