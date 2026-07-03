# Security and privacy

## Where is my data stored?

All board content is stored encrypted at rest (AES-256) in AWS data centers in the EU (Frankfurt) and US (Virginia). Your workspace admin chooses the data region when the workspace is created; it cannot be changed afterwards without a support migration.

## Encryption and access

All traffic uses TLS 1.2+. Board content is encrypted at rest, and access is scoped by workspace membership and per-board permissions. CloudCanvas staff cannot open your boards without an explicit, logged support-access grant from a workspace admin.

## Compliance

CloudCanvas is SOC 2 Type II certified and GDPR compliant. Business plans can sign a DPA and use EU-only data residency. We are not HIPAA compliant, please don't store protected health information on boards.

## SSO and account security

Business plans support SAML SSO (Okta, Azure AD, Google Workspace) and enforced 2FA. All plans support TOTP two-factor authentication under **Account → Security**. Sessions expire after 30 days of inactivity, and admins can force-logout any member from the audit panel.

## Data deletion

Deleting a board moves it to Recently deleted for 30 days, then it is purged permanently. Deleting a workspace starts a 14-day grace period, after which all content is unrecoverable. You can request a full export of workspace data before deletion via billing@cloudcanvas.app.
