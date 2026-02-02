#!/bin/bash

# Four.meme Skill Setup Script
# Installs dependencies and creates .env template

set -e

echo "🔧 Setting up Four.meme Token Launcher skill..."
echo ""

# Get script directory (skill root)
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$SKILL_DIR"

echo "📦 Installing Node.js dependencies..."

# Initialize package.json if it doesn't exist
if [ ! -f package.json ]; then
  cat > package.json << 'EOF'
{
  "name": "fourmeme-launch-skill",
  "version": "1.0.0",
  "description": "OpenClaw skill for launching tokens on Four.meme",
  "type": "module",
  "scripts": {
    "launch": "node scripts/launch-token.js",
    "balance": "node scripts/check-balance.js"
  },
  "keywords": ["fourmeme", "token", "launch", "bsc", "memecoin"],
  "author": "OpenClaw",
  "license": "MIT"
}
EOF
  echo "✅ Created package.json"
fi

# Install dependencies
npm install ethers axios dotenv form-data 2>&1 | grep -v "npm WARN"

echo ""
echo "📝 Setting up environment..."

# Create .env template if not exists
if [ ! -f .env ]; then
  cat > .env << 'EOF'
# BSC Wallet Configuration
PRIVATE_KEY=your_bsc_wallet_private_key_here
BSC_RPC_URL=https://bsc-dataseed.binance.org/

# Optional: Use alternative RPC endpoints for better reliability
# BSC_RPC_URL=https://bsc-dataseed1.binance.org/
# BSC_RPC_URL=https://bsc-dataseed2.binance.org/
# BSC_RPC_URL=https://bsc.publicnode.com
EOF
  echo "✅ Created .env template"
  echo ""
  echo "⚠️  ACTION REQUIRED:"
  echo "   Edit .env and add your BSC wallet private key"
  echo ""
  echo "   To get your private key:"
  echo "   1. Open MetaMask"
  echo "   2. Click the 3 dots menu"
  echo "   3. Account details → Show private key"
  echo "   4. Copy and paste into .env file"
  echo ""
else
  echo "ℹ️  .env already exists (not overwriting)"
fi

# Create .gitignore if not exists
if [ ! -f .gitignore ]; then
  cat > .gitignore << 'EOF'
.env
node_modules/
*.log
EOF
  echo "✅ Created .gitignore"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env and add your BSC wallet private key"
echo "  2. Run: node scripts/check-balance.js"
echo "  3. Make sure you have at least 0.02 BNB"
echo "  4. Launch a token: node scripts/launch-token.js --help"
echo ""
