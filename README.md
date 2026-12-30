Wallet
======

## Getting started

```sh
make up     # docker compose up (database + app replicas behind nginx)
make down   # stop and remove containers (the database volume is kept)
```

Or:

```sh
docker compose up --build
```

- Use `make up background=yes` to run in the background. Add `log=yes` to follow all logs.
- Both replicas reload changes in `src/`. Run `make logs` to follow them.
- See `prisma/schema.prisma` for the models and `prisma/migrations/` for the data.
- For local editor types, optionally run `npm ci` with Node.js 24.
- Run `make down` to stop the services. The database is preserved.

The GraphQL API is available at <http://localhost:3000/graphql>. Set
`WALLET_PORT` to use another port.

## Balance calculation

- `balance` is the sum of incoming `COMPLETED` transactions minus the sum of
  outgoing `COMPLETED` transactions.
- `available` is `balance` minus the active outgoing holds. A `HELD` transaction
  is active until a `COMPLETED` or `FAILED` transaction refers to it through
  `parent_id`.
- Incoming `HELD` transactions and all `FAILED` transactions change neither value.

An unknown user name returns `null`.

## Query results

### Alice

```graphql
query {
  user(name: "Alice") {
    name
    accounts {
      id
      currency
      balance
      available
    }
  }
}
```

```json
{
  "data": {
    "user": {
      "name": "Alice",
      "accounts": [
        {
          "id": 101,
          "currency": "USD",
          "balance": 5723.68,
          "available": 5423.68
        },
        {
          "id": 102,
          "currency": "USD",
          "balance": 501.23,
          "available": 301.23
        },
        {
          "id": 103,
          "currency": "EUR",
          "balance": 972.62,
          "available": 972.62
        },
        {
          "id": 104,
          "currency": "GBP",
          "balance": 0,
          "available": 0
        }
      ]
    }
  }
}
```

### Bob

```graphql
query {
  user(name: "Bob") {
    name
    accounts {
      id
      currency
      balance
      available
    }
  }
}
```

```json
{
  "data": {
    "user": {
      "name": "Bob",
      "accounts": [
        {
          "id": 201,
          "currency": "USD",
          "balance": 620.57,
          "available": 560.57
        },
        {
          "id": 202,
          "currency": "EUR",
          "balance": 309.4,
          "available": 309.4
        },
        {
          "id": 203,
          "currency": "EUR",
          "balance": 150,
          "available": 116.67
        }
      ]
    }
  }
}
```

### Charlie

```graphql
query {
  user(name: "Charlie") {
    name
    accounts {
      id
      currency
      balance
      available
    }
  }
}
```

```json
{
  "data": {
    "user": {
      "name": "Charlie",
      "accounts": [
        {
          "id": 301,
          "currency": "USD",
          "balance": 1047.23,
          "available": 1047.23
        },
        {
          "id": 302,
          "currency": "GBP",
          "balance": 0,
          "available": 0
        }
      ]
    }
  }
}
```