# Whisker & Crown — Chess & Variants

A 100% client-side chess, chess-variants, and endgame-practice web app featuring Pippin Paws.

## Running Locally

Open `index.html` directly in your browser (works over both `file://` and HTTP), or serve the folder with any static HTTP server:

```bash
python -m http.server 8000
```

## Running Tests

Open `tests/test-suite.html` in Chrome/Edge or run headlessly:

```bash
google-chrome --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$(pwd)/tests/test-suite.html"
```

---

## Pushing to GitHub

1. Create a new empty repository on GitHub (for example, `whisker-and-crown`) without a README/gitignore.
2. Push this initialized `main` branch:

```bash
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

---

## CI/CD Deployment (GitHub Actions → AWS S3)

Every push or manual dispatch on `main` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. **`test` job**: Executes `tests/test-suite.html` in headless Chrome and blocks deployment if any assertion fails.
2. **`deploy` job**: Stages only runtime assets (`index.html`, `css/`, `js/`), syncs them to your S3 bucket (`--delete` removes stale files; `index.html` is served with `no-cache`), and optionally invalidates CloudFront (`/*`). Pull requests run `test` only.

> **Note on AWS CloudTrail vs. CloudFront:** AWS CloudTrail automatically audits your deployment API calls (`PutObject`, `DeleteObject`, etc.). If you also use **Amazon CloudFront** in front of S3, add `CLOUDFRONT_DISTRIBUTION_ID` below so CI clears the edge cache on each deploy.

### Required GitHub Repository Secrets & Variables

Go to **Settings → Secrets and variables → Actions** in your GitHub repository:

**Secrets**
- `S3_BUCKET` *(required)*: Target S3 bucket name (e.g. `my-chess-site-bucket`, without `s3://`).
- **Authentication** *(choose one)*:
  - **Option A — OIDC Role (Recommended):** `AWS_ROLE_ARN` = IAM Role ARN configured for GitHub OIDC (`token.actions.githubusercontent.com`).
  - **Option B — Static IAM Keys:** `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.
- `CLOUDFRONT_DISTRIBUTION_ID` *(optional)*: Set if CloudFront fronts your S3 bucket so CI runs `create-invalidation --paths "/*"`.

**Variables**
- `AWS_REGION` *(optional, defaults to `us-east-1`)*: Your S3 bucket's AWS region.

### Minimal IAM Permissions Policy

Attach a policy like this to the IAM role (`AWS_ROLE_ARN`) or deploy user:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
    },
    {
      "Effect": "Allow",
      "Action": ["cloudfront:CreateInvalidation"],
      "Resource": "*"
    }
  ]
}
```
