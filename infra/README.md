# Worlds Ago on AWS

Terraform for the two static sites and their pipeline, each site served from a private S3 bucket through CloudFront over HTTPS:

| Name                                    | What                    | From                              |
| --------------------------------------- | ----------------------- | --------------------------------- |
| `app.<domain>`                          | the app (the simulator) | `npm run build`, `out/`           |
| `<domain>`, `www.<domain>` → `<domain>` | the site                | `npm run build:site`, `site/out/` |

One certificate (ACM, us-east-1) covers `<domain>` and `*.<domain>`. A CloudFront Function reads `/` as `index.html` (and, on the site, sends `www` to the bare domain). Every answer carries the security headers and the content policy of `csp.json`. The deploy workflow (`.github/workflows/deploy.yml`) signs in with GitHub OIDC: no AWS keys are kept in GitHub.

## Once

1. **Domain.** Register it in Route 53 (console → Route 53 → Registered domains → Register domains), with privacy protection and auto-renew. Registration also creates the hosted zone that Terraform uses.
2. **AWS CLI.** Sign in with a profile for the account, e.g. `aws configure sso --profile worldsago`, then `aws sts get-caller-identity --profile worldsago`.
3. **State bucket.**
   ```sh
   cd infra/bootstrap
   terraform init
   terraform apply -var aws_profile=worldsago     # prints state_bucket
   ```
4. **The sites.**
   ```sh
   cd infra
   cp example.tfvars terraform.tfvars               # domain_name, aws_profile
   terraform init -backend-config="bucket=<state_bucket>" -backend-config="profile=worldsago"
   terraform plan
   terraform apply                                  # the certificate and CloudFront take 5–20 minutes
   ```
   If the domain is registered in another account (or at another registrar), set `create_hosted_zone = true`: apply the zone first (`terraform apply -target=aws_route53_zone.this`), set the domain's name servers to `terraform output name_servers`, then apply the rest.
5. **GitHub**, once the repository is there. In `terraform.tfvars` set `github_repository = "<owner>/<name>"` and `github_repository_ids` (`gh api repos/<owner>/<name> --jq '.owner.id, .id'`: GitHub names the repository in the OIDC subject with its ids), and `create_github_oidc_provider = false` if the account already has GitHub's OIDC provider. `terraform apply`, then in the repository → Settings → Secrets and variables → Actions add the values of `terraform output`. As secrets, those that hold the number of the AWS account, which the logs of a public repository would otherwise show to all: `AWS_DEPLOY_ROLE_ARN`, `APP_BUCKET`, `SITE_BUCKET`. As variables: `APP_DISTRIBUTION_ID`, `SITE_DISTRIBUTION_ID` (and `AWS_REGION` if not `eu-central-1`).

From then on every push and pull request builds the app and the site on GitHub, checks the rules of the code (the tests that open no page) and opens the pages of the site, and a push to `master` that passes deploys both builds, to `app.<domain>` and `<domain>`. The tests of the 3D scene, the cost of a picture and `radical check` are run on the maker's computer (`npm run check`), not on GitHub, whose runners have no graphics processor to draw the scene with. `master` takes changes only through pull requests whose branch is up to date and whose check is green (the repository's rule "master: through pull requests with a green check"). A tree is checked once: a check that passes leaves a mark (an artifact `checked-<tree>`, kept 3 days), and a push to `master` whose tree has one, as a merge of an up-to-date pull request leaves it, runs no test again: it builds and deploys.

## To know

- The app is the root of the repository, and the site is in `site/`.
- No test-data bucket and no CI role: the tests need no private files, so the check reaches AWS only to deploy.
- The deploy role is made only when `github_repository` is set: the rest can be applied before the repository is on GitHub.
- Mail records are made only when `mail.json` exists (its shape is described in `mail.tf`).

## Analytics

The site has no analytics script and sets no cookie, so it needs no consent screen; it keeps only the chosen language in the browser's local storage, and the app only the learner's own settings (language, picture quality) in the browser's local storage. CloudFront writes the access logs of both distributions (`analytics.tf`) into the private bucket `worldsago-logs-<account>` in us-east-1, without the visitor's IP address, cookies or query strings; they are deleted after 400 days. To read them:

```sh
npm run stats                            # the last 30 days, opened as a page with charts
npm run stats -- --days 90
node infra/analytics.mjs                 # the same without opening the page
```

It syncs the bucket to `infra/.analytics/` (kept out of git) and prints the page views and entries by day, the pages, where the entries came from, the countries, the devices and the browsers; bots are left out. The app's distribution is logged the same way (into `app/` of the bucket), and the report ends with the app's openings: by day, those from the site by the site's page, and the others by where they came from. The same numbers with charts, in Polish, are in `infra/.analytics/report.html`, which `npm run stats` opens.

The site changes its pages without loading them, so a page gone to from its menu would not be in the logs. For it, and for what is not a page (a myth whose answer was read, the quiz answered to its end, an animal opened in the app), the browser asks for a small file: `/seen/page/pl/animals.txt`, `/seen/myth/…`, `/seen/quiz/…`, `/seen/animal/…` (`site/seen.ts`). The request is one more line in the same logs, it carries no cookie, and nothing is kept in the browser. The logs leave out the query string, so what is counted has to be in the path.

The report counts page views, not people: how many different readers there were cannot be known from these logs.

## Costs

The hosted zone costs 0.50 USD a month and the domain its yearly fee. The certificate is free. The app's export is about 90 MB, most of it the 3D models, which CloudFront compresses and caches; its free tier covers 1 TB of transfer and 10 million requests a month.
