# Mail at the domain: the records of its mailbox (as Zoho Mail's for IsoStride), their values in mail.json:
#   { "mx": ["10 mx.zoho.eu", …], "txt": ["zoho-verification=…", "v=spf1 include:zohomail.eu ~all"],
#     "dmarc": "v=DMARC1; p=none; rua=mailto:contact@<domain>",
#     "dkim": { "selector": "zmail", "value": "v=DKIM1; k=rsa; p=…" } }     (dkim null until the provider shows its key)
# Without the file no mail record is made.

locals {
  mail = fileexists("${path.module}/mail.json") ? jsondecode(file("${path.module}/mail.json")) : null
}

resource "aws_route53_record" "mail_mx" {
  count   = local.mail == null ? 0 : 1
  zone_id = local.zone_id
  name    = var.domain_name
  type    = "MX"
  ttl     = 3600
  records = try(local.mail.mx, [])
}

# One TXT record set per name in Route 53: the provider's verification and SPF side by side.
resource "aws_route53_record" "mail_txt" {
  count           = local.mail == null ? 0 : 1
  zone_id         = local.zone_id
  name            = var.domain_name
  type            = "TXT"
  ttl             = 300
  records         = try(local.mail.txt, [])
  allow_overwrite = true
}

resource "aws_route53_record" "mail_dmarc" {
  count   = local.mail == null ? 0 : 1
  zone_id = local.zone_id
  name    = "_dmarc.${var.domain_name}"
  type    = "TXT"
  ttl     = 300
  records = [try(local.mail.dmarc, "")]
}

# A DKIM key is longer than one TXT string may be (255 characters): split into strings of one record.
resource "aws_route53_record" "mail_dkim" {
  for_each = { for k in try(local.mail.dkim, null) == null ? [] : [local.mail.dkim] : k.selector => k.value }
  zone_id  = local.zone_id
  name     = "${each.key}._domainkey.${var.domain_name}"
  type     = "TXT"
  ttl      = 300
  records  = [join("\"\"", regexall(".{1,255}", each.value))]
}
