#!/usr/bin/env node

/**
 * Four.meme Token Launcher
 * Standalone script to launch ERC-20 tokens via Four.meme protocol
 * 
 * Usage:
 *   node launch-token.js --name "Token" --symbol "TKN" --desc "My token" --label AI
 */

import { ethers } from 'ethers';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load .env from skill directory or parent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const skillRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(skillRoot, '.env') });

// Constants
const BASE_URL = 'https://four.meme/meme-api/v1';
const FOURMEME_CONTRACT = '0x5c952063c7fc8610FFDB798152D69F0B9550762b';
const DEFAULT_WBNB = '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c';
const CREATE_FEE = '0.01'; // BNB
const DEFAULT_LOGO = path.join(skillRoot, 'assets', 'default-token.png');

// Contract ABI (minimal)
const ABI = [
  {
    inputs: [
      { internalType: 'bytes', name: 'createArg', type: 'bytes' },
      { internalType: 'bytes', name: 'sign', type: 'bytes' }
    ],
    name: 'createToken',
    outputs: [],
    stateMutability: 'payable',
    type: 'function'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, name: 'creator', type: 'address' },
      { indexed: false, name: 'token', type: 'address' },
      { indexed: false, name: 'requestId', type: 'uint256' },
      { indexed: false, name: 'name', type: 'string' },
      { indexed: false, name: 'symbol', type: 'string' },
      { indexed: false, name: 'totalSupply', type: 'uint256' },
      { indexed: false, name: 'launchTime', type: 'uint256' },
      { indexed: false, name: 'launchFee', type: 'uint256' }
    ],
    name: 'TokenCreate',
    type: 'event'
  }
];

// Parse CLI arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const params = {
    name: null,
    symbol: null,
    desc: null,
    label: 'Meme',
    tax: 1,
    presale: 0,
    antisnipe: false,
    logo: DEFAULT_LOGO,
    web: null,
    twitter: null,
    telegram: null,
    apiUrl: null,
    apiDesc: null
  };

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Four.meme Token Launcher

Usage:
  node launch-token.js --name "Token" --symbol "TKN" --desc "Description" [options]

Required:
  --name <string>       Token full name
  --symbol <string>     Token ticker symbol
  --desc <string>       Token description

Options:
  --label <category>    Meme|AI|Defi|Games|Infra|De-Sci|Social|Depin|Charity|Others (default: Meme)
  --tax <rate>          1|3|5|10 percent (default: 1)
  --presale <amount>    Creator pre-buy in BNB (default: 0)
  --antisnipe           Enable anti-snipe protection
  --logo <path>         Path or URL to token logo (default: assets/default-token.png)
  --web <url>           Project website
  --twitter <url>       Twitter URL
  --telegram <url>      Telegram URL
  --api-url <url>       Agent API endpoint URL (must be https://)
  --api-desc <text>     Agent API description

Examples:
  node launch-token.js --name "Kuro Token" --symbol "KURO" --desc "Black cat token" --label AI
  node launch-token.js --name "DogeAI" --symbol "DOGE" --desc "AI meme" --presale 0.1 --antisnipe
`);
    process.exit(0);
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = args[i + 1];

    switch (arg) {
      case '--name':
        params.name = next;
        i++;
        break;
      case '--symbol':
        params.symbol = next;
        i++;
        break;
      case '--desc':
        params.desc = next;
        i++;
        break;
      case '--label':
        params.label = next;
        i++;
        break;
      case '--tax':
        params.tax = parseInt(next);
        i++;
        break;
      case '--presale':
        params.presale = parseFloat(next);
        i++;
        break;
      case '--antisnipe':
        params.antisnipe = true;
        break;
      case '--logo':
        params.logo = next;
        i++;
        break;
      case '--web':
        params.web = next;
        i++;
        break;
      case '--twitter':
        params.twitter = next;
        i++;
        break;
      case '--telegram':
        params.telegram = next;
        i++;
        break;
      case '--api-url':
        params.apiUrl = next;
        i++;
        break;
      case '--api-desc':
        params.apiDesc = next;
        i++;
        break;
    }
  }

  // Validate required params
  if (!params.name || !params.symbol || !params.desc) {
    console.error('❌ Missing required parameters: --name, --symbol, --desc');
    console.error('Run with --help for usage information');
    process.exit(1);
  }

  return params;
}

// Initialize wallet and provider
function getWallet() {
  const privateKey = process.env.PRIVATE_KEY;
  const rpcUrl = process.env.BSC_RPC_URL || 'https://bsc-dataseed.binance.org/';

  if (!privateKey) {
    console.error('❌ PRIVATE_KEY not set in .env file');
    console.error('Run scripts/setup.sh to create .env template');
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  return new ethers.Wallet(privateKey, provider);
}

// Step 1: Generate nonce
async function generateNonce(address) {
  const { data } = await axios.post(`${BASE_URL}/private/user/nonce/generate`, {
    accountAddress: address.toLowerCase(),
    verifyType: 'LOGIN',
    networkCode: 'BSC'
  });

  if (data?.code !== '0') {
    throw new Error(`Nonce generation failed: ${JSON.stringify(data)}`);
  }

  return data.data;
}

// Step 2: Login with signature
async function login(wallet) {
  const address = await wallet.getAddress();

  console.log('🔐 Authenticating with Four.meme...');
  const nonce = await generateNonce(address);

  const message = `You are sign in Meme ${nonce}`;
  const signature = await wallet.signMessage(message);

  const { data } = await axios.post(`${BASE_URL}/private/user/login/dex`, {
    region: 'WEB',
    langType: 'EN',
    loginIp: '',
    inviteCode: '',
    verifyInfo: {
      address: address.toLowerCase(),
      networkCode: 'BSC',
      signature,
      verifyType: 'LOGIN'
    },
    walletName: 'MetaMask'
  });

  if (data?.code !== '0') {
    throw new Error(`Login failed: ${JSON.stringify(data)}`);
  }

  console.log('✅ Authenticated');
  return data.data;
}

// Step 3: Upload image
async function uploadImage(imageInput, accessToken) {
  console.log('📤 Uploading image...');

  const form = new FormData();

  // Handle different input types
  if (typeof imageInput === 'string' && imageInput.startsWith('http')) {
    // Download from URL
    const response = await axios.get(imageInput, { responseType: 'arraybuffer' });
    form.append('file', Buffer.from(response.data), 'image.png');
  } else if (typeof imageInput === 'string') {
    // Local file
    if (!fs.existsSync(imageInput)) {
      console.warn(`⚠️  Logo file not found: ${imageInput}, using default`);
      imageInput = DEFAULT_LOGO;
    }
    form.append('file', fs.createReadStream(imageInput));
  } else {
    throw new Error('Invalid image input');
  }

  const { data } = await axios.post(`${BASE_URL}/private/token/upload`, form, {
    headers: {
      ...form.getHeaders(),
      'meme-web-access': accessToken
    }
  });

  if (data?.code !== '0') {
    throw new Error(`Image upload failed: ${JSON.stringify(data)}`);
  }

  const imageUrl = data.data;
  console.log(`✅ Image uploaded: ${imageUrl}`);
  return imageUrl;
}

// Step 4: Prepare token creation
async function prepareCreate(params, accessToken) {
  console.log('📋 Preparing token creation...');

  const payload = {
    name: params.name,
    shortName: params.symbol,
    desc: params.desc,
    imgUrl: params.imageUrl,
    launchTime: Date.now() + 60000, // 1 minute from now
    label: params.label,
    preSale: String(params.presale),
    onlyMPC: params.antisnipe,
    lpTradingFee: 0.0025,
    totalSupply: 1000000000,
    raisedAmount: 24,
    saleRate: 0.8,
    reserveRate: 0,
    funGroup: false,
    clickFun: false,
    symbol: 'BNB',
    symbolAddress: DEFAULT_WBNB
  };

  // Only include non-empty URLs
  if (params.web) payload.webUrl = params.web;
  if (params.twitter) payload.twitterUrl = params.twitter;
  if (params.telegram) payload.telegramUrl = params.telegram;

  const { data } = await axios.post(`${BASE_URL}/private/token/create`, payload, {
    headers: {
      'meme-web-access': accessToken
    }
  });

  if (data?.code !== '0') {
    throw new Error(`Token creation preparation failed: ${JSON.stringify(data)}`);
  }

  console.log('✅ Creation parameters ready');
  return {
    createArg: data.data.createArg || data.data.create_arg,
    signature: data.data.signature || data.data.sign,
    launchTime: payload.launchTime
  };
}

// Step 5: Submit to blockchain
async function submitToBlockchain(createArg, signature, presale, wallet) {
  console.log('⛓️  Submitting to BSC blockchain...');

  const contract = new ethers.Contract(FOURMEME_CONTRACT, ABI, wallet);

  const createArgBytes = ethers.getBytes(createArg);
  const signatureBytes = ethers.getBytes(signature);

  const createFee = ethers.parseEther(CREATE_FEE);
  const presaleAmount = ethers.parseEther(String(presale));
  const totalValue = createFee + presaleAmount;

  console.log(`💰 Sending ${ethers.formatEther(totalValue)} BNB (${CREATE_FEE} fee + ${presale} presale)`);

  const tx = await contract.createToken(createArgBytes, signatureBytes, {
    value: totalValue
  });

  console.log(`⏳ Waiting for confirmation... ${tx.hash}`);
  const receipt = await tx.wait();

  console.log(`✅ Transaction confirmed in block ${receipt.blockNumber}`);

  // Extract token address from TokenCreate event
  const TOPIC = ethers.id('TokenCreate(address,address,uint256,string,string,uint256,uint256,uint256)');
  const IFACE = new ethers.Interface(ABI);

  let tokenAddress, requestId;
  for (const log of receipt.logs) {
    if (log.topics[0] === TOPIC) {
      const decoded = IFACE.decodeEventLog('TokenCreate', log.data, log.topics);
      tokenAddress = decoded.token;
      requestId = decoded.requestId.toString();
      break;
    }
  }

  if (!tokenAddress) {
    throw new Error('TokenCreate event not found in receipt');
  }

  return {
    tokenAddress,
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    requestId,
    gasUsed: receipt.gasUsed.toString()
  };
}

// Main function
async function main() {
  try {
    const params = parseArgs();

    console.log('\n🚀 Four.meme Token Launcher\n');
    console.log(`Name:     ${params.name}`);
    console.log(`Symbol:   ${params.symbol}`);
    console.log(`Label:    ${params.label}`);
    console.log(`Presale:  ${params.presale} BNB`);
    console.log('');

    const wallet = getWallet();
    const address = await wallet.getAddress();
    console.log(`Wallet:   ${address}\n`);

    // Check balance
    const balance = await wallet.provider.getBalance(address);
    const balanceBNB = ethers.formatEther(balance);
    const required = parseFloat(CREATE_FEE) + params.presale + 0.001; // + gas estimate

    console.log(`Balance:  ${balanceBNB} BNB`);
    console.log(`Required: ${required.toFixed(4)} BNB\n`);

    if (parseFloat(balanceBNB) < required) {
      console.error(`❌ Insufficient balance. Need at least ${required.toFixed(4)} BNB`);
      process.exit(1);
    }

    // Execute launch flow
    const accessToken = await login(wallet);
    const imageUrl = await uploadImage(params.logo, accessToken);

    params.imageUrl = imageUrl;
    const { createArg, signature, launchTime } = await prepareCreate(params, accessToken);

    const result = await submitToBlockchain(createArg, signature, params.presale, wallet);

    // Build URLs
    const fourmemeUrl = `https://four.meme/token/bsc/${result.tokenAddress}`;
    const bscscanUrl = `https://bscscan.com/tx/${result.txHash}`;

    // Output JSON result
    const output = {
      tokenAddress: result.tokenAddress,
      txHash: result.txHash,
      blockNumber: result.blockNumber,
      requestId: result.requestId,
      fourmemeUrl,
      bscscanUrl,
      imageUrl,
      launchTime,
      gasUsed: result.gasUsed
    };

    console.log('\n🎉 Token launched successfully!\n');
    console.log(`Token:     ${result.tokenAddress}`);
    console.log(`Four.meme: ${fourmemeUrl}`);
    console.log(`BSCScan:   ${bscscanUrl}\n`);
    console.log(JSON.stringify(output, null, 2));

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response?.data) {
      console.error('API Response:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

main();
