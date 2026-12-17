#!/bin/bash
# Build the docs site and publish site/docs-site/ to S3 + CloudFront.
#
# Order matters. Astro emits content-hashed assets under `_astro/`. A naive
# `aws s3 sync --delete` can remove an old hash while CloudFront is still
# serving HTML that points at it → CSS 404 → fully unstyled page. Publish new
# hashes first, swap HTML second, invalidate third, and never delete `_astro/`
# objects in the same deploy.

set -euo pipefail

: "${S3_BUCKET:?S3_BUCKET is required}"
: "${DISTRIBUTION_ID:?DISTRIBUTION_ID is required}"

npm run astro:build

aws s3 sync site/docs-site/_astro/ "s3://${S3_BUCKET}/_astro/" \
  --cache-control "public,max-age=31536000,immutable"

aws s3 sync site/docs-site/ "s3://${S3_BUCKET}/" \
  --exclude "_astro/*" \
  --delete \
  --cache-control "public,max-age=60,must-revalidate"

aws cloudfront create-invalidation \
  --distribution-id "${DISTRIBUTION_ID}" \
  --paths "/*"
