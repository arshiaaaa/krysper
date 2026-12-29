# Krysper smart contract

```shell
npm install
npm test
cp .env.example .env   # fill in a Sepolia RPC URL and a test-only private key
npm run deploy         # put the printed address in ../Krysper_Frontend/.env
```

If you change the contract, copy the new ABI into `../Krysper_Frontend/src/utils/Transactions.json`.
