# Clawd4U OpenClaw Skill

Launch tokens for anyone on Twitter, directly from your OpenClaw agent.

## Install

```bash
openclaw skill install clawd4u/clawd4u-skill
```

## Usage

```javascript
// In your OpenClaw agent
const result = await skill.launch({
  symbol: "COOL",
  beneficiary: "@someone",
  taxRate: 5,
  description: "A cool token"
});

console.log("Token created:", result.tokenAddress);
```

## API

### `skill.launch(params)`

| Parameter | Type | Description |
|-----------|------|-------------|
| symbol | string | Token ticker (e.g., "COOL") |
| beneficiary | string | Twitter handle (with or without @) |
| taxRate | number | 1, 3, 5, or 10 (%) |
| description | string | Token description |

### Response

```json
{
  "success": true,
  "tokenAddress": "0x...",
  "txHash": "0x...",
  "beneficiary": "someone",
  "taxRate": 5
}
```

## Features

- Automatic custody wallet creation for beneficiaries
- Built-in anti-sniper protection via Four.meme
- Configurable tax rates (1%, 3%, 5%, 10%)
- Automatic PancakeSwap listing when bonding curve fills
- Beneficiaries claim via Twitter verification at https://clawd4u.fun/claim

## Links

- Website: https://clawd4u.fun
- API Docs: https://clawd4u.fun/skill
- Twitter: [@Clawd4U](https://twitter.com/Clawd4U)

## License

MIT
