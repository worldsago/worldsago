# The deploy workflow of GitHub Actions signs in to AWS with OIDC: a role it may take, no keys kept in
# GitHub. Made once the repository is on GitHub (github_repository set); nothing of this file before.
locals {
  github = var.github_repository != null
}

resource "aws_iam_openid_connect_provider" "github" {
  count          = local.github && var.create_github_oidc_provider ? 1 : 0
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_openid_connect_provider" "github" {
  count = local.github && !var.create_github_oidc_provider ? 1 : 0
  url   = "https://token.actions.githubusercontent.com"
}

locals {
  github_owner = local.github ? split("/", var.github_repository)[0] : ""
  github_name  = local.github ? split("/", var.github_repository)[1] : ""
  # The repository as GitHub names it in the OIDC subject: with the ids of the owner and of the repository.
  github_subject  = local.github ? "repo:${local.github_owner}@${var.github_repository_ids.owner}/${local.github_name}@${var.github_repository_ids.repository}" : ""
  github_oidc_arn = one(concat(aws_iam_openid_connect_provider.github[*].arn, data.aws_iam_openid_connect_provider.github[*].arn))
}

data "aws_iam_policy_document" "deploy_trust" {
  count = local.github ? 1 : 0
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [local.github_oidc_arn]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
    # Only the workflow on the deploy branch of this repository. GitHub names the repository in the subject
    # with the ids of the owner and of the repository (immutable subject), so a repository of the same
    # name made again after a deletion or a rename is not let in.
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["${local.github_subject}:ref:refs/heads/${var.github_branch}"]
    }
  }
}

resource "aws_iam_role" "deploy" {
  count                = local.github ? 1 : 0
  name                 = "worldsago-deploy"
  assume_role_policy   = data.aws_iam_policy_document.deploy_trust[0].json
  max_session_duration = 3600
}

# What a deploy does, for the app and the site: the files of their buckets replaced, the caches of their distributions cleared.
data "aws_iam_policy_document" "deploy" {
  statement {
    actions   = ["s3:ListBucket"]
    resources = [module.app.bucket_arn, module.site.bucket_arn]
  }
  statement {
    actions   = ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"]
    resources = ["${module.app.bucket_arn}/*", "${module.site.bucket_arn}/*"]
  }
  statement {
    actions   = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
    resources = [module.app.distribution_arn, module.site.distribution_arn]
  }
}

resource "aws_iam_role_policy" "deploy" {
  count  = local.github ? 1 : 0
  name   = "deploy-sites"
  role   = aws_iam_role.deploy[0].id
  policy = data.aws_iam_policy_document.deploy.json
}
