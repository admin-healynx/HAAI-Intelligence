#!/bin/bash
# ─── HAAI GCP Deployment Script ───────────────────────────────────────────
# Usage: ./deploy-gcp.sh
# Prerequisites: gcloud CLI installed and authenticated
# ─────────────────────────────────────────────────────────────────────────

set -e

# ── Config — edit these ────────────────────────────────────────────────────
PROJECT_ID="your-gcp-project-id"
REGION="asia-south1"          # Mumbai — closest to India
SERVICE_NAME="haai"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"
DB_INSTANCE="haai-postgres"
DB_NAME="haai_db"
DB_USER="haai_user"

echo "🚀 HAAI GCP Deployment"
echo "Project: ${PROJECT_ID} | Region: ${REGION}"

# ── Step 1: Set project ────────────────────────────────────────────────────
gcloud config set project "${PROJECT_ID}"

# ── Step 2: Enable required APIs ──────────────────────────────────────────
echo "Enabling GCP APIs..."
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  sql-component.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  containerregistry.googleapis.com \
  --quiet

# ── Step 3: Create Cloud SQL instance (if not exists) ────────────────────
if ! gcloud sql instances describe "${DB_INSTANCE}" --quiet 2>/dev/null; then
  echo "Creating Cloud SQL PostgreSQL 16 instance..."
  gcloud sql instances create "${DB_INSTANCE}" \
    --database-version=POSTGRES_16 \
    --tier=db-g1-small \
    --region="${REGION}" \
    --storage-auto-increase \
    --storage-size=10GB \
    --backup-start-time=03:00 \
    --quiet

  echo "Creating database and user..."
  gcloud sql databases create "${DB_NAME}" \
    --instance="${DB_INSTANCE}" \
    --quiet

  DB_PASSWORD=$(openssl rand -base64 24)
  gcloud sql users create "${DB_USER}" \
    --instance="${DB_INSTANCE}" \
    --password="${DB_PASSWORD}" \
    --quiet

  # Save connection info to Secret Manager
  CONNECTION_NAME=$(gcloud sql instances describe "${DB_INSTANCE}" \
    --format="value(connectionName)")

  DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@/haai_db?host=/cloudsql/${CONNECTION_NAME}"

  echo "Storing DATABASE_URL in Secret Manager..."
  echo -n "${DATABASE_URL}" | gcloud secrets create haai-db-url \
    --data-file=- \
    --quiet 2>/dev/null || \
  echo -n "${DATABASE_URL}" | gcloud secrets versions add haai-db-url \
    --data-file=- \
    --quiet

  echo "✅ Cloud SQL created. Connection: ${CONNECTION_NAME}"
  echo "⚠️  Save this password somewhere safe: ${DB_PASSWORD}"
else
  echo "Cloud SQL instance already exists, skipping creation."
  CONNECTION_NAME=$(gcloud sql instances describe "${DB_INSTANCE}" \
    --format="value(connectionName)")
fi

# ── Step 4: Store other secrets ───────────────────────────────────────────
echo "Configuring secrets..."

store_secret() {
  local name=$1
  local value=$2
  echo -n "${value}" | gcloud secrets create "${name}" --data-file=- --quiet 2>/dev/null || \
  echo -n "${value}" | gcloud secrets versions add "${name}" --data-file=- --quiet
}

# JWT Secret
if [ -n "${JWT_SECRET}" ]; then
  store_secret "haai-jwt-secret" "${JWT_SECRET}"
else
  JWT_SECRET=$(openssl rand -base64 32)
  store_secret "haai-jwt-secret" "${JWT_SECRET}"
  echo "Generated JWT_SECRET: ${JWT_SECRET}"
fi

# Anthropic API Key
if [ -n "${ANTHROPIC_API_KEY}" ]; then
  store_secret "haai-anthropic-key" "${ANTHROPIC_API_KEY}"
else
  echo "⚠️  Set ANTHROPIC_API_KEY env var before running this script"
fi

# ── Step 5: Build and push Docker image ───────────────────────────────────
echo "Building Docker image..."
gcloud builds submit \
  --tag "${IMAGE_NAME}:latest" \
  --timeout=20m \
  .

echo "✅ Image built: ${IMAGE_NAME}:latest"

# ── Step 6: Run DB migrations ─────────────────────────────────────────────
echo "Running Prisma migrations via Cloud Run job..."
gcloud run jobs create haai-migrate \
  --image="${IMAGE_NAME}:latest" \
  --region="${REGION}" \
  --set-secrets="DATABASE_URL=haai-db-url:latest" \
  --add-cloudsql-instances="${CONNECTION_NAME}" \
  --command="sh" \
  --args="-c,npx prisma db push --skip-generate" \
  --quiet 2>/dev/null || true

gcloud run jobs execute haai-migrate \
  --region="${REGION}" \
  --wait \
  --quiet

echo "✅ Database schema applied"

# ── Step 7: Deploy Cloud Run service ──────────────────────────────────────
echo "Deploying to Cloud Run..."
gcloud run deploy "${SERVICE_NAME}" \
  --image="${IMAGE_NAME}:latest" \
  --region="${REGION}" \
  --platform=managed \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=10 \
  --concurrency=80 \
  --cpu=1 \
  --memory=1Gi \
  --timeout=60 \
  --add-cloudsql-instances="${CONNECTION_NAME}" \
  --set-secrets="\
DATABASE_URL=haai-db-url:latest,\
JWT_SECRET=haai-jwt-secret:latest,\
ANTHROPIC_API_KEY=haai-anthropic-key:latest" \
  --set-env-vars="\
NODE_ENV=production,\
NEXT_PUBLIC_APP_URL=https://${SERVICE_NAME}-$(gcloud config get-value account | md5sum | head -c8).a.run.app" \
  --quiet

# ── Step 8: Print service URL ─────────────────────────────────────────────
SERVICE_URL=$(gcloud run services describe "${SERVICE_NAME}" \
  --region="${REGION}" \
  --format="value(status.url)")

echo ""
echo "═══════════════════════════════════════════════"
echo "✅ HAAI deployed successfully!"
echo "🌐 URL: ${SERVICE_URL}"
echo "🗄️  Cloud SQL: ${CONNECTION_NAME}"
echo "═══════════════════════════════════════════════"
echo ""
echo "Next steps:"
echo "  1. Set custom domain in GCP Console → Cloud Run → Manage Custom Domains"
echo "  2. Update NEXT_PUBLIC_APP_URL secret with your real domain"
echo "  3. Add SMS provider (MSG91/Twilio) for production OTP"
