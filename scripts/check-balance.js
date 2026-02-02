#!/usr/bin/env node

/**
 * Check BSC wallet balance
 * Simple script to verify wallet has enough BNB for token creation
 */

import { ethers } from 'ethers';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load .env from skill directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const skillRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(skillRoot, '.env') });

const CREATE_FEE = 0.01; // BNB
const GAS_ESTIMATE = 0.001; // BNB (conservative estimate)

async function main() {
  try {
    const privateKey = process.env.PRIVATE_KEY;
    const rpcUrl = process.env.BSC_RPC_URL || 'https://bsc-dataseed.binance.org/';

    if (!privateKey) {
      console.error('❌ PRIVATE_KEY not set in .env file');
      console.error('Run scripts/setup.sh to create .env template');
      process.exit(1);
    }

    console.log('🔍 Checking BSC wallet balance...\n');

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);
    const address = await wallet.getAddress();

    // Get balance
    const balance = await provider.getBalance(address);
    const balanceBNB = parseFloat(ethers.formatEther(balance));

    // Get current gas price
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice;
    const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice, 'gwei'));

    // Estimate costs
    const estimatedGas = 2700000; // Based on typical token creation
    const gasCostBNB = parseFloat(ethers.formatEther(gasPrice * BigInt(estimatedGas)));
    const totalCost = CREATE_FEE + gasCostBNB;

    // Display results
    console.log('Wallet Information:');
    console.log('─────────────────────────────────────────────');
    console.log(`Address:      ${address}`);
    console.log(`Balance:      ${balanceBNB.toFixed(6)} BNB`);
    console.log('');
    console.log('Network Information:');
    console.log('─────────────────────────────────────────────');
    console.log(`RPC:          ${rpcUrl}`);
    console.log(`Gas Price:    ${gasPriceGwei.toFixed(2)} gwei`);
    console.log('');
    console.log('Token Creation Costs:');
    console.log('─────────────────────────────────────────────');
    console.log(`Creation Fee: ${CREATE_FEE} BNB`);
    console.log(`Est. Gas:     ${gasCostBNB.toFixed(6)} BNB (~${(estimatedGas / 1000000).toFixed(1)}M gas)`);
    console.log(`Total:        ${totalCost.toFixed(6)} BNB`);
    console.log('');

    // Check if sufficient
    if (balanceBNB >= totalCost) {
      console.log(`✅ Sufficient balance for token creation`);
      console.log(`   Remaining after creation: ${(balanceBNB - totalCost).toFixed(6)} BNB`);
    } else {
      console.log(`❌ Insufficient balance`);
      console.log(`   Need:      ${totalCost.toFixed(6)} BNB`);
      console.log(`   Have:      ${balanceBNB.toFixed(6)} BNB`);
      console.log(`   Shortfall: ${(totalCost - balanceBNB).toFixed(6)} BNB`);
    }

    console.log('');
    console.log('Notes:');
    console.log('─────────────────────────────────────────────');
    console.log('• Gas estimates are conservative and may be lower');
    console.log('• Add presale amount to total if using --presale option');
    console.log('• Recommended minimum: 0.02 BNB for safety margin');
    console.log('');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

main();
