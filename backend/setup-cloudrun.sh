#!/bin/bash

# Set project ID
PROJECT_ID="epperv-01"
SERVICE_NAME="chainweave-backend"
REGION="us-central1"

echo "🚀 Setting up Cloud Run deployment for ChainWeave AI Backend..."

# Set the project
gcloud config set project $PROJECT_ID

# Enable required APIs
echo "📡 Enabling required APIs..."
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com

# Create secrets for environment variables
echo "🔐 Creating secrets in Secret Manager..."

# Create all the secrets with your values
gcloud secrets create chainweave-mongodb-uri --data-file=<(echo -n "$MONGODB_URI") || true
gcloud secrets create chainweave-jwt-secret --data-file=<(echo -n "$JWT_SECRET") || true
gcloud secrets create chainweave-openai-api-key --data-file=<(echo -n "$OPENAI_API_KEY") || true
gcloud secrets create chainweave-gemini-api-key --data-file=<(echo -n "$GEMINI_API_KEY") || true
gcloud secrets create chainweave-pinata-api-key --data-file=<(echo -n "$PINATA_API_KEY") || true
gcloud secrets create chainweave-pinata-secret-key --data-file=<(echo -n "$PINATA_SECRET_KEY") || true
gcloud secrets create chainweave-pinata-jwt --data-file=<(echo -n "$PINATA_JWT") || true
gcloud secrets create chainweave-zetachain-rpc-url --data-file=<(echo -n "$ZETACHAIN_TESTNET_RPC_URL") || true
gcloud secrets create chainweave-private-key --data-file=<(echo -n "$ADMIN_PRIVATE_KEY") || true

# Grant Cloud Run access to secrets
echo "🔑 Granting Cloud Run access to secrets..."
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format="value(projectNumber)")
CLOUD_RUN_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

for secret in chainweave-mongodb-uri chainweave-jwt-secret chainweave-openai-api-key chainweave-gemini-api-key chainweave-pinata-api-key chainweave-pinata-secret-key chainweave-pinata-jwt chainweave-zetachain-rpc-url chainweave-private-key; do
    gcloud secrets add-iam-policy-binding $secret \
        --member="serviceAccount:${CLOUD_RUN_SA}" \
        --role="roles/secretmanager.secretAccessor"
done

echo "✅ Cloud Run setup completed!"
echo "📋 Next step: Run 'gcloud builds submit --config cloudbuild-cloudrun.yaml' to deploy"
