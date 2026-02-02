# Four.meme API Reference

Condensed documentation for Four.meme token creation API.

## Base URL
```
https://four.meme/meme-api/v1
```

## Authentication Flow

### 1. Generate Nonce
```
POST /private/user/nonce/generate
```

**Request:**
```json
{
  "accountAddress": "0x...",
  "verifyType": "LOGIN",
  "networkCode": "BSC"
}
```

**Response:**
```json
{
  "code": "0",
  "data": "nonce_string_here"
}
```

### 2. Sign Message
Sign the following message with your wallet:
```
You are sign in Meme {nonce}
```

Example with ethers.js:
```javascript
const message = `You are sign in Meme ${nonce}`;
const signature = await wallet.signMessage(message);
```

### 3. Login
```
POST /private/user/login/dex
```

**Request:**
```json
{
  "region": "WEB",
  "langType": "EN",
  "loginIp": "",
  "inviteCode": "",
  "verifyInfo": {
    "address": "0x...",
    "networkCode": "BSC",
    "signature": "0x...",
    "verifyType": "LOGIN"
  },
  "walletName": "MetaMask"
}
```

**Response:**
```json
{
  "code": "0",
  "data": "access_token_here"
}
```

Use this access token in subsequent requests via header:
```
meme-web-access: {access_token}
```

## Token Creation Flow

### 4. Upload Image
```
POST /private/token/upload
Content-Type: multipart/form-data
Header: meme-web-access: {access_token}
```

**Request:**
- Form field: `file` = image file (PNG/JPG)

**Response:**
```json
{
  "code": "0",
  "data": "https://static.four.meme/..."
}
```

### 5. Prepare Token Creation
```
POST /private/token/create
Header: meme-web-access: {access_token}
```

**Request:**
```json
{
  "name": "Token Name",
  "shortName": "SYMBOL",
  "desc": "Token description",
  "imgUrl": "https://static.four.meme/...",
  "launchTime": 1740708849097,
  "label": "Meme",
  "preSale": "0",
  "onlyMPC": false,
  "lpTradingFee": 0.0025,
  "totalSupply": 1000000000,
  "raisedAmount": 24,
  "saleRate": 0.8,
  "reserveRate": 0,
  "funGroup": false,
  "clickFun": false,
  "symbol": "BNB",
  "symbolAddress": "0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c"
}
```

**Optional Fields** (omit if empty, do NOT send as empty strings):
```json
{
  "webUrl": "https://...",
  "twitterUrl": "https://...",
  "telegramUrl": "https://..."
}
```

**Response:**
```json
{
  "code": "0",
  "data": {
    "createArg": "0x...",
    "signature": "0x..."
  }
}
```

### 6. Submit to Blockchain

**Contract:** `0x5c952063c7fc8610FFDB798152D69F0B9550762b` (TokenManager2)

**Function:** `createToken(bytes createArg, bytes sign)` payable

**Value:** 0.01 BNB + presale amount

**ABI:**
```json
[
  {
    "inputs": [
      { "internalType": "bytes", "name": "createArg", "type": "bytes" },
      { "internalType": "bytes", "name": "sign", "type": "bytes" }
    ],
    "name": "createToken",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
]
```

**Event Emitted:**
```json
{
  "name": "TokenCreate",
  "inputs": [
    { "name": "creator", "type": "address" },
    { "name": "token", "type": "address" },
    { "name": "requestId", "type": "uint256" },
    { "name": "name", "type": "string" },
    { "name": "symbol", "type": "string" },
    { "name": "totalSupply", "type": "uint256" },
    { "name": "launchTime", "type": "uint256" },
    { "name": "launchFee", "type": "uint256" }
  ]
}
```

Extract `token` address from this event.

## Token Categories (labels)

- `Meme` (default)
- `AI`
- `Defi`
- `Games`
- `Infra`
- `De-Sci`
- `Social`
- `Depin`
- `Charity`
- `Others`

## Fixed Parameters

These values MUST be used as-is:

| Parameter | Value | Notes |
|-----------|-------|-------|
| `totalSupply` | `1000000000` | 1 billion tokens |
| `raisedAmount` | `24` | Target raise in BNB |
| `saleRate` | `0.8` | 80% for sale |
| `reserveRate` | `0` | No reserve |
| `lpTradingFee` | `0.0025` | 0.25% fee |
| `funGroup` | `false` | Not a fun group |
| `clickFun` | `false` | No click fun |
| `symbol` | `"BNB"` | Base currency |
| `symbolAddress` | `"0xbb4c..."` | WBNB address |

## Important Notes

### Empty URL Fields
**CRITICAL:** Do NOT send empty strings for URL fields. Omit them entirely:

❌ **Wrong:**
```json
{
  "webUrl": "",
  "twitterUrl": "",
  "telegramUrl": ""
}
```

✅ **Correct:**
```json
{
  // Omit URL fields if not provided
}
```

Or if you have values:
```json
{
  "webUrl": "https://example.com"
  // Omit twitterUrl and telegramUrl
}
```

### Launch Time
- Timestamp in milliseconds (Unix epoch)
- Recommended: `Date.now() + 60000` (1 minute from now)
- Gives time for transaction to confirm before trading starts

### Presale Amount
- String value in BNB
- Example: `"0.1"` = 0.1 BNB
- Creator gets this amount of tokens at creation
- Paid as part of transaction value

### Anti-Snipe (onlyMPC)
- `true` = enables anti-snipe protection
- `false` = no protection
- Helps prevent MEV bots from front-running

## Rate Limits

- Unknown exact limits
- Recommended: wait 60 seconds between requests
- Use same access token for multiple operations

## Error Codes

All successful responses have `"code": "0"`

Common error codes:
- Rate limit: HTTP 429
- Invalid token: HTTP 401
- Validation error: `code` != "0" with error message in response

## URLs After Creation

- Four.meme page: `https://four.meme/token/bsc/{tokenAddress}`
- BSCScan: `https://bscscan.com/tx/{txHash}`
- BSCScan token: `https://bscscan.com/token/{tokenAddress}`

## Token Lifecycle

1. **Creation** — Token deployed with bonding curve
2. **Trading** — Users buy/sell on bonding curve on Four.meme
3. **Graduation** — At ~18 BNB market cap, auto-migrates to PancakeSwap
4. **DEX Trading** — Liquidity locked and burned on PancakeSwap

## Gas Estimates

- Token creation: ~2.7M gas
- At 3 gwei: ~0.0081 BNB
- Total cost: 0.01 + 0.0081 + presale = **0.0181+ BNB**
