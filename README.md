# Lineage block explorer backend

NestJS API and scraper for the block explorer. Migrated from [AIBlockOfficial/explorer-backend](https://github.com/AIBlockOfficial/explorer-backend); active development continues here under [lineage-foundation](https://github.com/lineage-foundation).

Upstream declared **MIT** in `package.json`; this repo includes a matching [LICENSE](LICENSE) file.

## Usage

Provide environment variables (see `.env.sample`):

```shell
cp .env.sample .env
```

Run with Docker Compose:

```shell
docker-compose up
```

Format and lint:

```shell
npm run format
npm run lint
```

Generate a database migration:

```shell
npm run db:migration:generate <file-name>
```

Run migrations:

```shell
npm run db:migration:run
```

## Configuration notes

- Config keys under `ablock` in code and **`ABLOCK_*`** environment variables are **legacy names** from the AIBlock stack; they still refer to storage/mempool node URLs. Point them at your Lineage or test infrastructure when deploying.
- Default `DB_DATABASE_NAME` in `.env.sample` is `block-explorer-db`; adjust if you reuse an existing database name.

## Links

- **Repository:** [github.com/lineage-foundation/block-explorer-backend](https://github.com/lineage-foundation/block-explorer-backend)
- **Organization:** [github.com/lineage-foundation](https://github.com/lineage-foundation)
- [Lineage Foundation](https://lineage.foundation/)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
