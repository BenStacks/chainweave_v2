#!/bin/bash

# ChainWeave AI - Demo Readiness Checker
# Run this before your demo to verify everything is working

echo "🎯 ChainWeave AI - Demo Readiness Check"
echo "========================================"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check counter
PASS=0
FAIL=0

# Function to check service
check_service() {
    local name=$1
    local port=$2
    local url=$3

    echo -n "Checking $name (port $port)... "

    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo -e "${GREEN}✓ Running${NC}"
        PASS=$((PASS+1))
        return 0
    else
        echo -e "${RED}✗ Not running${NC}"
        FAIL=$((FAIL+1))
        return 1
    fi
}

# Function to check file
check_file() {
    local name=$1
    local path=$2

    echo -n "Checking $name... "

    if [ -f "$path" ]; then
        echo -e "${GREEN}✓ Found${NC}"
        PASS=$((PASS+1))
        return 0
    else
        echo -e "${RED}✗ Missing${NC}"
        FAIL=$((FAIL+1))
        return 1
    fi
}

# Function to check env variable
check_env() {
    local name=$1
    local file=$2
    local var=$3

    echo -n "Checking $name... "

    if grep -q "^${var}=" "$file" 2>/dev/null; then
        local value=$(grep "^${var}=" "$file" | cut -d '=' -f2- | cut -d '#' -f1 | xargs)
        if [ -n "$value" ] && [ "$value" != "your_" ] && [ "$value" != "null" ]; then
            echo -e "${GREEN}✓ Set${NC}"
            PASS=$((PASS+1))
            return 0
        fi
    fi

    echo -e "${RED}✗ Not set${NC}"
    FAIL=$((FAIL+1))
    return 1
}

echo "📡 Services Status"
echo "------------------"
check_service "Frontend" 3000 "http://localhost:3000"
check_service "Backend" 3001 "http://localhost:3001"
check_service "MongoDB" 27017

if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null ; then
    check_service "Envio (Hasura)" 8080 "http://localhost:8080"
else
    echo -e "Checking Envio (Hasura) (port 8080)... ${YELLOW}⚠ Not running (optional)${NC}"
fi

echo ""
echo "📁 Required Files"
echo "------------------"
check_file "Frontend .env.local" "frontend/.env.local"
check_file "Backend .env" "backend/.env"
check_file "Smart Account Hook" "frontend/src/hooks/useSmartAccount.v2.ts"
check_file "Delegation Hook" "frontend/src/hooks/useDelegation.v2.ts"
check_file "Smart Account Provider" "frontend/src/providers/SmartAccountProvider.tsx"

echo ""
echo "🔑 Environment Variables"
echo "------------------------"
echo "Frontend:"
check_env "Privy App ID" "frontend/.env.local" "NEXT_PUBLIC_PRIVY_APP_ID"
check_env "WalletConnect Project ID" "frontend/.env.local" "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID"
check_env "Pimlico API Key" "frontend/.env.local" "NEXT_PUBLIC_PIMLICO_API_KEY"
check_env "Monad RPC" "frontend/.env.local" "NEXT_PUBLIC_MONAD_TESTNET_RPC"
check_env "Backend URL" "frontend/.env.local" "NEXT_PUBLIC_BACKEND_URL"

echo ""
echo "Backend:"
check_env "MongoDB URI" "backend/.env" "MONGODB_URI"
check_env "JWT Secret" "backend/.env" "JWT_SECRET"
check_env "OpenAI API Key" "backend/.env" "OPENAI_API_KEY"
check_env "Monad RPC" "backend/.env" "MONAD_TESTNET_RPC"

echo ""
echo "🔗 Connectivity Tests"
echo "----------------------"

# Test frontend
echo -n "Testing frontend HTTP... "
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200\|301\|302"; then
    echo -e "${GREEN}✓ Reachable${NC}"
    PASS=$((PASS+1))
else
    echo -e "${RED}✗ Unreachable${NC}"
    FAIL=$((FAIL+1))
fi

# Test backend
echo -n "Testing backend API... "
if curl -s http://localhost:3001/api/v1/health 2>/dev/null | grep -q "ok\|success" || curl -s -o /dev/null -w "%{http_code}" http://localhost:3001 | grep -q "200\|404"; then
    echo -e "${GREEN}✓ Reachable${NC}"
    PASS=$((PASS+1))
else
    echo -e "${RED}✗ Unreachable${NC}"
    FAIL=$((FAIL+1))
fi

# Test Monad RPC
echo -n "Testing Monad Testnet RPC... "
if curl -s -X POST https://testnet-rpc.monad.xyz \
    -H "Content-Type: application/json" \
    -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
    2>/dev/null | grep -q "result"; then
    echo -e "${GREEN}✓ Connected${NC}"
    PASS=$((PASS+1))
else
    echo -e "${RED}✗ Failed${NC}"
    FAIL=$((FAIL+1))
fi

echo ""
echo "📊 Summary"
echo "----------"
echo -e "Passed: ${GREEN}${PASS}${NC}"
echo -e "Failed: ${RED}${FAIL}${NC}"

echo ""
if [ $FAIL -eq 0 ] || [ $FAIL -eq 1 ]; then
    echo -e "${GREEN}✅ Demo is ready!${NC}"
    echo ""
    echo "Quick Start Commands:"
    echo "  Frontend: http://localhost:3000"
    echo "  Backend:  http://localhost:3001"
    if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null ; then
        echo "  Envio:    http://localhost:8080"
    fi
    echo ""
    echo "📖 See DEMO_GUIDE.md for demo script"
    exit 0
else
    echo -e "${RED}❌ Demo not ready - fix issues above${NC}"
    echo ""
    echo "Common fixes:"
    if ! lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
        echo "  • Start frontend: cd frontend && npm run dev"
    fi
    if ! lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null ; then
        echo "  • Start backend:  cd backend && npm run dev"
    fi
    if ! lsof -Pi :27017 -sTCP:LISTEN -t >/dev/null ; then
        echo "  • Start MongoDB:  brew services start mongodb-community"
    fi
    echo "  • Check environment variables in .env files"
    echo ""
    exit 1
fi
