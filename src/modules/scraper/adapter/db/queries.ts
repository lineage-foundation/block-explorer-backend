export const getTxnsHashesForAddressesQuery = () => {
  return `
    select distinct t.hash, b.num
    from transaction t
    inner join block b on b.hash = t."blockHash"
    inner join tx_in tin on t.hash = tin."txHash"
    inner join tx_out tout on t.hash = tout."txHash"
    where tout."scriptPublicKey" = ANY($1)
    order by b.num desc
    limit $2
    offset $3;
  `;
};

export const countTxnsHashesForAddressesQuery = () => {
  return `
    select count(*)
    from (
      select distinct t.hash, b.num
      from transaction t
      inner join block b on b.hash = t."blockHash"
      inner join tx_in tin on t.hash = tin."txHash"
      inner join tx_out tout on t.hash = tout."txHash"
      where tout."scriptPublicKey" = ANY($1)
      order by b.num asc
    ) temp
  `;
};

export const getCoinsForAllAddressesQuery = () => {
  return `
    select *
    from (
      select address,
        date,
        "outIds",
        row_number() over (
            partition by address
            order by date desc
            ) as rowNumber
      from coins_history
    ) temp
    where temp.rowNumber = 1;
  `;
};
