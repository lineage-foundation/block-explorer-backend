export interface IBlock {
  header: IBlockHeader;
  transactions: string[];
}

export interface IBlockHeader {
  version: number;
  bits: number;
  // TODO: Type
  nonce_and_mining_tx_hash: any[];
  b_num: number;
  timestamp: number;
  seed_value: number[];
  previous_hash: string;
  txs_merkle_root_and_hash: [string, string];
}

export * from "./block.entity";
export * from "./transaction.entity";
export * from "./tx-in.entity";
export * from "./tx-out.entity";
export * from "./tx-in-expanded.entity";
