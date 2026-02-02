# Four.meme Troubleshooting Guide

Common issues and solutions for token launching.

## Setup Issues

### ❌ "PRIVATE_KEY not set in .env file"

**Cause:** Missing or invalid .env configuration

**Solution:**
1. Run `bash scripts/setup.sh` to create .env template
2. Edit `.env` file
3. Add your BSC wallet private key (without 0x prefix)
4. Save the file

**Getting your private key:**
1. Open MetaMask
2. Click account menu (3 dots)
3. Account details → Show private key
4. Enter password
5. Copy the key and paste into `.env`

### ❌ "Cannot find module 'ethers'"

**Cause:** Dependencies not installed

**Solution:**
```bash
cd skill/
npm install
```

Or run:
```bash
bash scripts/setup.sh
```

## Balance Issues

### ❌ "Insufficient balance"

**Cause:** Not enough BNB in wallet

**Solution:**
1. Check current balance: `node scripts/check-balance.js`
2. Send BNB to your wallet address
3. Minimum required: 0.02 BNB (0.01 fee + 0.001 gas + buffer)
4. If using presale: add presale amount to minimum

**Where to get BNB:**
- Buy on exchange (Binance, Coinbase, etc.)
- Bridge from another chain
- Use faucet (testnet only)

### ❌ "Transaction underpriced"

**Cause:** Gas price too low

**Solution:**
- Wait a few minutes for network congestion to clear
- Script uses current gas price automatically
- Check BSC gas prices: https://bscscan.com/gastracker

## API Issues

### ❌ HTTP 429 "Too Many Requests"

**Cause:** Rate limiting by Four.meme API

**Solution:**
- Wait 60 seconds before retrying
- Don't spam the API
- Each login attempt counts toward rate limit

### ❌ "Nonce generation failed"

**Cause:** API connection issue or invalid address

**Solution:**
1. Check internet connection
2. Verify wallet address is valid
3. Try again in a few seconds
4. Check if Four.meme is operational: https://four.meme

### ❌ "Login failed"

**Cause:** Invalid signature or expired nonce

**Solution:**
- Nonces expire after ~5 minutes
- Make sure wallet signs the correct message
- Check that PRIVATE_KEY is correct
- Try the flow again from the beginning

### ❌ "Image upload failed"

**Cause:** File not found, wrong format, or too large

**Solution:**
1. Verify image file exists: `ls -la path/to/image.png`
2. Supported formats: PNG, JPG, JPEG
3. Recommended size: under 1MB
4. Use local file instead of URL if download fails
5. Try default logo: omit `--logo` parameter

### ❌ "webUrl empty string error"

**Cause:** Sending empty strings for optional URL fields

**Solution:**
- Don't use `--web`, `--twitter`, or `--telegram` if you don't have values
- The script automatically omits empty URL fields
- This error should not occur with the provided scripts

### ❌ "Token creation preparation failed"

**Cause:** Invalid parameters or API rejection

**Solution:**
1. Check all required fields are provided
2. Verify label is valid: Meme, AI, Defi, etc.
3. Check tax rate is one of: 1, 3, 5, 10
4. Ensure presale amount is reasonable (not negative)
5. Review console output for specific error details

## Blockchain Issues

### ❌ "Transaction failed" / "Execution reverted"

**Cause:** Contract rejected the transaction

**Solution:**
1. Verify createArg and signature are valid
2. Check you sent correct BNB amount (0.01 + presale)
3. Ensure wallet has enough BNB for gas
4. Try again with higher gas limit
5. Check BSCScan for error details

### ❌ "TokenCreate event not found in receipt"

**Cause:** Transaction succeeded but event parsing failed

**Solution:**
- Token was likely created successfully
- Check transaction on BSCScan for token address
- Look for TokenCreate event in logs
- Token address is in event data

### ❌ "Network error"

**Cause:** RPC endpoint unavailable or slow

**Solution:**
Try alternative BSC RPC endpoints in `.env`:
```
BSC_RPC_URL=https://bsc-dataseed1.binance.org/
# or
BSC_RPC_URL=https://bsc-dataseed2.binance.org/
# or
BSC_RPC_URL=https://bsc.publicnode.com
```

## Token Issues

### ❓ "Token created but not showing on Four.meme"

**Cause:** Launch time in future, or indexing delay

**Solution:**
- Wait for launch time to pass (default: 1 minute after creation)
- Check Four.meme page: `https://four.meme/token/bsc/{address}`
- Allow up to 5 minutes for indexing
- Verify on BSCScan that token exists

### ❓ "Can't trade yet"

**Cause:** Launch time not reached

**Solution:**
- Trading starts at the launch time you specified
- Default: 1 minute after transaction confirmation
- Check token page on Four.meme for countdown
- Wait for "Trading started" status

## Command Line Issues

### ❌ "node: command not found"

**Cause:** Node.js not installed

**Solution:**
```bash
# macOS
brew install node

# Ubuntu/Debian
sudo apt install nodejs npm

# Or download from: https://nodejs.org/
```

### ❌ "Permission denied"

**Cause:** Scripts not executable

**Solution:**
```bash
chmod +x scripts/*.sh scripts/*.js
```

### ❌ "Unexpected token" or syntax error

**Cause:** Using old Node.js version

**Solution:**
- Requires Node.js 18+ for ES modules
- Check version: `node --version`
- Update if needed: https://nodejs.org/

## Debugging Tips

### Enable Verbose Logging

Edit script to add logging:
```javascript
console.log('Debug:', JSON.stringify(data, null, 2));
```

### Check Transaction on BSCScan

1. Copy transaction hash from output
2. Visit: `https://bscscan.com/tx/{hash}`
3. Check Status (Success/Failed)
4. View Logs tab for events
5. Check Internal Txns for value transfers

### Verify Token Contract

1. Visit: `https://bscscan.com/token/{tokenAddress}`
2. Check total supply (should be 1,000,000,000)
3. Verify holder count
4. Check contract creation transaction

### Test with Small Amount First

Before launching real token:
1. Test with minimal presale (0 or 0.001 BNB)
2. Use test name/symbol
3. Verify full flow works
4. Then launch real token

## Getting Help

If issues persist:

1. **Check logs** — Review console output for error details
2. **Check BSCScan** — Verify wallet balance and transactions
3. **Check Four.meme** — Verify service is operational
4. **Try again** — Many issues are transient (network, rate limits)

## Common Error Messages

| Error | Likely Cause | Solution |
|-------|--------------|----------|
| "Insufficient funds" | Low BNB balance | Add more BNB |
| "Nonce too low" | Stuck transaction | Wait or increase gas |
| "Gas required exceeds allowance" | Gas limit too low | Retry (auto gas estimate) |
| "execution reverted" | Contract rejected | Check params & balance |
| "ENOENT: no such file" | File not found | Check file path |
| "Invalid private key" | Wrong key format | Check .env PRIVATE_KEY |

## Prevention

- Keep 0.05+ BNB in wallet for multiple launches
- Test with small amounts first
- Don't launch during high network congestion
- Save successful launch parameters for reuse
- Back up your .env file securely
