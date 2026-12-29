# Security
The prototype has no authentication. User questions are sent to its Express server; avoid personal information. The catalog is trusted local demo data: the front end interpolates its fields into HTML, so never allow untrusted catalog edits before sanitizing output. The API needs stronger input validation and rate limiting before internet deployment. No credentials, real user records or book files included.

Dependency review: the recovered lockfile initially reported three advisories (moderate, high, critical). Compatible lockfile updates resolved the reported advisories; repeat npm audit regularly. The backend remains a local prototype.
