// More articles. Same format as articles.js.
window.ARTICLES = window.ARTICLES.concat([
 {
  "slug": "storing-passwords-correctly",
  "date": "2026-10-28",
  "read": 6,
  "title": "Storing Passwords Without Regret",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "Hash with a slow, salted algorithm and never invent your own scheme.",
  "body": "<p>Hash with a slow, salted algorithm and never invent your own scheme.</p><h2>Use a password hash</h2><p>Use Argon2id, scrypt or bcrypt. These are slow on purpose, which makes stolen hashes expensive to crack. Fast hashes such as SHA-256 are the wrong tool.</p><pre><code>const hash = await argon2.hash(password);\nconst ok = await argon2.verify(hash, attempt);</code></pre><h2>Let the library salt</h2><p>Do not manage salts yourself. The libraries above generate a unique salt per password and store it inside the hash string.</p><h2>Plan for upgrades</h2><p>Store the algorithm parameters with the hash so you can raise the cost later and rehash users when they next sign in.</p>"
 },
 {
  "slug": "jwt-mistakes",
  "date": "2026-10-25",
  "read": 7,
  "title": "Five JWT Mistakes in Real Apps",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "Tokens are easy to issue and easy to misuse. Common errors and safer defaults.",
  "body": "<p>Tokens are easy to issue and easy to misuse. Common errors and safer defaults.</p><h2>Accepting alg none</h2><p>Pin the expected algorithm when verifying. Never let the token header choose it.</p><h2>Long-lived tokens</h2><p>Keep access tokens short, minutes not days, and rotate refresh tokens on use.</p><h2>Storing tokens in localStorage</h2><p>Any XSS bug can read localStorage. Prefer an HttpOnly, Secure, SameSite cookie.</p><h2>Putting secrets in the payload</h2><p>A JWT is signed, not encrypted. Anyone can decode it. Store identifiers, not private data.</p>"
 },
 {
  "slug": "xss-output-encoding",
  "date": "2026-10-22",
  "read": 6,
  "title": "Stopping XSS With Output Encoding",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "Escape on output, in the right context, and prefer frameworks that do it by default.",
  "body": "<p>Escape on output, in the right context, and prefer frameworks that do it by default.</p><h2>Encode by context</h2><p>HTML text, attributes, URLs and JavaScript each need different escaping. One generic escape function is not enough.</p><h2>Avoid raw HTML sinks</h2><p>Treat innerHTML and dangerouslySetInnerHTML as raw SQL for the browser. Use textContent when you only need text.</p><pre><code>el.textContent = userInput; // safe\nel.innerHTML = userInput;   // unsafe</code></pre><h2>Add a CSP</h2><p>A Content Security Policy limits the damage when something slips through. It supplements encoding, it does not replace it.</p>"
 },
 {
  "slug": "csrf-explained",
  "date": "2026-10-19",
  "read": 6,
  "title": "CSRF: Why Cookies Need Extra Care",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "Browsers send cookies automatically. That is the whole problem.",
  "body": "<p>Browsers send cookies automatically. That is the whole problem.</p><h2>How the attack works</h2><p>A malicious page makes the victim's browser send a request to your site, and the browser attaches the session cookie.</p><h2>Defenses</h2><p>Set SameSite=Lax or Strict on session cookies, and require an anti-forgery token on state-changing requests.</p><h2>Use correct verbs</h2><p>Never change state on GET. Side effects belong behind POST, PUT or DELETE with a token.</p>"
 },
 {
  "slug": "secrets-in-git",
  "date": "2026-10-16",
  "read": 6,
  "title": "Secrets in Git History",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "Deleting a leaked key from the latest commit does not remove it from history.",
  "body": "<p>Deleting a leaked key from the latest commit does not remove it from history.</p><h2>Assume it is burned</h2><p>Once a secret is pushed, rotate it. Rewriting history does not undo copies, forks or caches.</p><h2>Prevent the leak</h2><p>Add a pre-commit secret scanner and keep .env files in .gitignore from the first commit.</p><pre><code>echo '.env' >> .gitignore</code></pre><h2>Use a secret manager</h2><p>Load secrets from environment variables or a managed vault at runtime, never from the repository.</p>"
 },
 {
  "slug": "dependency-supply-chain",
  "date": "2026-10-13",
  "read": 7,
  "title": "Supply Chain Risks in Your Dependencies",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "Every package you install is code you did not write and run with your permissions.",
  "body": "<p>Every package you install is code you did not write and run with your permissions.</p><h2>Pin and review</h2><p>Commit lockfiles and review dependency updates like code changes.</p><h2>Check before adding</h2><p>Look at maintainers, download history and recent changes. Typosquatted names are common.</p><h2>Limit install scripts</h2><p>Disable lifecycle scripts for packages that do not need them.</p><pre><code>npm ci --ignore-scripts</code></pre><h2>Audit regularly</h2><p>Run an audit in CI and fail the build on high-severity issues.</p>"
 },
 {
  "slug": "cors-misconfigurations",
  "date": "2026-10-10",
  "read": 6,
  "title": "CORS Is Not Authentication",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "CORS controls which browsers may read responses. It does not protect your API.",
  "body": "<p>CORS controls which browsers may read responses. It does not protect your API.</p><h2>What CORS does</h2><p>It relaxes the browser's same-origin rule. Non-browser clients ignore it completely.</p><h2>Common mistake</h2><p>Reflecting any Origin header and also allowing credentials lets any site read authenticated responses.</p><h2>Safer setup</h2><p>Keep an explicit allowlist of origins and still authenticate every request on the server.</p>"
 },
 {
  "slug": "rate-limiting-basics",
  "date": "2026-10-07",
  "read": 6,
  "title": "Rate Limiting That Actually Works",
  "tags": [
   "Security & pitfalls",
   "Backend & databases"
  ],
  "summary": "Limits protect login pages, APIs and your bill. Choose keys and windows carefully.",
  "body": "<p>Limits protect login pages, APIs and your bill. Choose keys and windows carefully.</p><h2>Pick the key</h2><p>Limit by account and by IP together. IP alone punishes shared networks, account alone ignores credential stuffing.</p><h2>Use a sliding window</h2><p>Fixed windows allow a burst at each boundary. A sliding window or token bucket is smoother.</p><h2>Return useful errors</h2><p>Send 429 with a Retry-After header so well-behaved clients can back off.</p>"
 },
 {
  "slug": "prompt-injection",
  "date": "2026-10-04",
  "read": 6,
  "title": "Prompt Injection in Practice",
  "tags": [
   "AI & tools",
   "Security & pitfalls"
  ],
  "summary": "If a model reads untrusted text, that text can try to give it orders.",
  "body": "<p>If a model reads untrusted text, that text can try to give it orders.</p><h2>The risk</h2><p>An email, web page or document the model summarizes may contain instructions aimed at the model.</p><h2>Reduce the blast radius</h2><p>Give the model the least access it needs. Require human confirmation for sending, deleting or paying.</p><h2>Separate data from instructions</h2><p>Mark untrusted content clearly and never let it choose which tools run.</p>"
 },
 {
  "slug": "ai-assistants-and-tests",
  "date": "2026-10-01",
  "read": 6,
  "title": "Using AI Assistants to Write Tests",
  "tags": [
   "AI & tools"
  ],
  "summary": "Assistants are good at test scaffolding and bad at knowing what matters.",
  "body": "<p>Assistants are good at test scaffolding and bad at knowing what matters.</p><h2>Good uses</h2><p>Generating fixtures, edge-case lists and boilerplate for table-driven tests.</p><h2>Watch for</h2><p>Tests that assert whatever the code currently does, including bugs. Read every assertion.</p><h2>Mutation check</h2><p>Break the code on purpose and confirm the new tests fail. Passing tests that cannot fail prove nothing.</p>"
 },
 {
  "slug": "hallucinated-packages",
  "date": "2026-09-28",
  "read": 6,
  "title": "Hallucinated Packages and Slopsquatting",
  "tags": [
   "AI & tools",
   "Security & pitfalls"
  ],
  "summary": "Assistants sometimes recommend libraries that do not exist. Attackers register those names.",
  "body": "<p>Assistants sometimes recommend libraries that do not exist. Attackers register those names.</p><h2>What happens</h2><p>A model suggests a plausible package name. If nobody owns it, an attacker can publish malware under it.</p><h2>Check every new package</h2><p>Confirm the name on the registry, the publisher, the age and the repository link before installing.</p><h2>Prefer known libraries</h2><p>If the assistant proposes something obscure, ask for the standard-library or mainstream alternative.</p>"
 },
 {
  "slug": "context-hygiene",
  "date": "2026-09-25",
  "read": 6,
  "title": "Giving AI Tools the Right Context",
  "tags": [
   "AI & tools"
  ],
  "summary": "Better answers come from smaller, cleaner context, not more of it.",
  "body": "<p>Better answers come from smaller, cleaner context, not more of it.</p><h2>Include what matters</h2><p>The failing test, the relevant file, the error text and the constraints.</p><h2>Leave out noise</h2><p>Whole repositories, unrelated logs and old conversation dilute the signal.</p><h2>State the goal</h2><p>Say what done looks like. Ambiguous goals produce confident wrong code.</p>"
 },
 {
  "slug": "llm-api-cost-control",
  "date": "2026-09-22",
  "read": 6,
  "title": "Controlling LLM API Costs",
  "tags": [
   "AI & tools",
   "Backend & databases"
  ],
  "summary": "Tokens are billed. A few habits keep invoices predictable.",
  "body": "<p>Tokens are billed. A few habits keep invoices predictable.</p><h2>Cache stable prefixes</h2><p>Reuse long system prompts and documents through prompt caching rather than resending them at full price.</p><h2>Match model to task</h2><p>Use a smaller model for classification and extraction, and a larger one only for hard reasoning.</p><h2>Set limits</h2><p>Cap max output tokens, add per-user quotas and alert on spend.</p>"
 },
 {
  "slug": "structured-output",
  "date": "2026-09-19",
  "read": 6,
  "title": "Getting Reliable Structured Output from Models",
  "tags": [
   "AI & tools",
   "Backend & databases"
  ],
  "summary": "Parse model output like untrusted input, because it is.",
  "body": "<p>Parse model output like untrusted input, because it is.</p><h2>Ask for a schema</h2><p>Request JSON that matches an explicit schema and validate it on receipt.</p><pre><code>const result = Schema.safeParse(JSON.parse(text));\nif (!result.success) retryOrFail();</code></pre><h2>Handle failure</h2><p>Retry once with the validation error, then fall back. Never crash on malformed output.</p><h2>Keep the model out of control flow</h2><p>Let code decide actions from validated fields, not from free text.</p>"
 },
 {
  "slug": "ai-code-review-limits",
  "date": "2026-09-16",
  "read": 6,
  "title": "What AI Code Review Misses",
  "tags": [
   "AI & tools"
  ],
  "summary": "Automated review finds patterns. It does not know your business rules.",
  "body": "<p>Automated review finds patterns. It does not know your business rules.</p><h2>Strong at</h2><p>Style issues, obvious bugs, missing null checks and known vulnerable patterns.</p><h2>Weak at</h2><p>Authorization logic, domain invariants and whether the change solves the right problem.</p><h2>Use it as a first pass</h2><p>Keep a human reviewer for design and permissions, and treat bot comments as suggestions.</p>"
 },
 {
  "slug": "n-plus-one-queries",
  "date": "2026-09-13",
  "read": 6,
  "title": "The N+1 Query Trap",
  "tags": [
   "Backend & databases"
  ],
  "summary": "One query for the list, one more for each row. It is slow and easy to miss.",
  "body": "<p>One query for the list, one more for each row. It is slow and easy to miss.</p><h2>Spot it</h2><p>A page that loads 50 items and fires 51 queries. Query logs and ORM debug output show it immediately.</p><h2>Fix it</h2><p>Eager-load related rows or fetch them in one query with a join or IN clause.</p><pre><code>SELECT * FROM comments WHERE post_id = ANY($1);</code></pre><h2>Guard it</h2><p>Add a test that asserts the query count for key endpoints.</p>"
 },
 {
  "slug": "database-transactions",
  "date": "2026-09-10",
  "read": 6,
  "title": "Transactions and Isolation Levels in Plain Terms",
  "tags": [
   "Backend & databases"
  ],
  "summary": "Know what your database guarantees before you rely on it.",
  "body": "<p>Know what your database guarantees before you rely on it.</p><h2>Atomicity</h2><p>Group related writes so they all succeed or all roll back.</p><h2>Isolation</h2><p>The default level in many databases still allows anomalies such as non-repeatable reads. Pick the level your logic needs.</p><h2>Keep them short</h2><p>Long transactions hold locks and block other work. Do slow network calls outside the transaction.</p>"
 },
 {
  "slug": "safe-migrations",
  "date": "2026-09-07",
  "read": 6,
  "title": "Zero-Downtime Schema Migrations",
  "tags": [
   "Backend & databases"
  ],
  "summary": "A migration that locks a big table is an outage.",
  "body": "<p>A migration that locks a big table is an outage.</p><h2>Expand then contract</h2><p>Add the new column nullable, backfill in batches, deploy code that uses it, then remove the old one.</p><h2>Avoid long locks</h2><p>Create indexes concurrently where your database supports it.</p><pre><code>CREATE INDEX CONCURRENTLY idx_users_email ON users (email);</code></pre><h2>Make it reversible</h2><p>Write a down migration or a tested rollback plan before you run anything in production.</p>"
 },
 {
  "slug": "idempotent-apis",
  "date": "2026-09-04",
  "read": 6,
  "title": "Designing Idempotent APIs",
  "tags": [
   "Backend & databases"
  ],
  "summary": "Retries happen. Your API should survive them.",
  "body": "<p>Retries happen. Your API should survive them.</p><h2>The problem</h2><p>A client times out and retries a payment request. Without protection, the customer is charged twice.</p><h2>Idempotency keys</h2><p>Accept a unique key per operation, store the first result and return it for repeats.</p><h2>Choose verbs well</h2><p>PUT and DELETE are idempotent by definition. POST needs a key.</p>"
 },
 {
  "slug": "caching-pitfalls",
  "date": "2026-09-01",
  "read": 6,
  "title": "Caching Pitfalls That Cause Stale Data",
  "tags": [
   "Backend & databases"
  ],
  "summary": "Caching is easy to add and hard to invalidate.",
  "body": "<p>Caching is easy to add and hard to invalidate.</p><h2>Define the staleness you accept</h2><p>Decide how old a value may be before you pick a TTL.</p><h2>Stampedes</h2><p>When a hot key expires, many requests recompute it at once. Use locking or early refresh.</p><h2>Do not cache per-user data publicly</h2><p>A shared cache key without the user identifier leaks one user's data to another.</p>"
 },
 {
  "slug": "connection-pooling",
  "date": "2026-08-29",
  "read": 6,
  "title": "Connection Pools and Why Your Database Falls Over",
  "tags": [
   "Backend & databases"
  ],
  "summary": "Too many connections is a common cause of sudden outages.",
  "body": "<p>Too many connections is a common cause of sudden outages.</p><h2>The limit</h2><p>Each database connection costs memory. Servers allow a fixed maximum.</p><h2>Pool size</h2><p>Size pools from the database capacity divided by instance count, not from guesswork.</p><h2>Serverless caution</h2><p>Many short-lived functions can exhaust connections. Use a pooler between them and the database.</p>"
 },
 {
  "slug": "logging-without-leaking",
  "date": "2026-08-26",
  "read": 6,
  "title": "Logging Without Leaking Secrets",
  "tags": [
   "Security & pitfalls",
   "Backend & databases"
  ],
  "summary": "Logs outlive requests and reach many people. Treat them as sensitive.",
  "body": "<p>Logs outlive requests and reach many people. Treat them as sensitive.</p><h2>Never log</h2><p>Passwords, tokens, full card numbers and personal data.</p><h2>Redact centrally</h2><p>Apply masking in the logging layer so individual developers cannot forget.</p><h2>Log what helps</h2><p>Request IDs, user IDs, timings and error codes make incidents debuggable without exposing content.</p>"
 },
 {
  "slug": "input-validation",
  "date": "2026-08-23",
  "read": 6,
  "title": "Validate Input at the Boundary",
  "tags": [
   "Security & pitfalls",
   "Backend & databases"
  ],
  "summary": "Check type, length and range where data enters, and reject early.",
  "body": "<p>Check type, length and range where data enters, and reject early.</p><h2>Allowlist over blocklist</h2><p>Define what is valid instead of trying to list everything bad.</p><h2>Validate on the server</h2><p>Client checks improve usability. Only server checks provide security.</p><h2>Use a schema library</h2><p>A single declared schema keeps validation consistent across endpoints.</p>"
 },
 {
  "slug": "file-upload-safety",
  "date": "2026-08-20",
  "read": 6,
  "title": "Handling File Uploads Safely",
  "tags": [
   "Security & pitfalls"
  ],
  "summary": "Uploads are a favorite attack path. Limit what you accept and where it goes.",
  "body": "<p>Uploads are a favorite attack path. Limit what you accept and where it goes.</p><h2>Check more than the extension</h2><p>Verify type from the content, enforce a size limit and generate your own filename.</p><h2>Store outside the web root</h2><p>Never serve uploaded files from a directory that can execute code.</p><h2>Serve with safe headers</h2><p>Set Content-Disposition and a correct Content-Type, ideally from a separate domain.</p>"
 },
 {
  "slug": "api-error-design",
  "date": "2026-08-17",
  "read": 6,
  "title": "Designing API Errors Clients Can Use",
  "tags": [
   "Backend & databases"
  ],
  "summary": "Good errors save support time and avoid leaking internals.",
  "body": "<p>Good errors save support time and avoid leaking internals.</p><h2>Use consistent shape</h2><p>Return a stable code, a human message and a request ID in every error.</p><h2>Pick correct status codes</h2><p>400 for bad input, 401 for unauthenticated, 403 for forbidden, 404 for missing, 409 for conflicts.</p><h2>Hide internals</h2><p>Log the stack trace on the server. Return a generic message to the client.</p>"
 },
 {
  "slug": "environment-config",
  "date": "2026-08-14",
  "read": 6,
  "title": "Configuration and Environment Variables Done Right",
  "tags": [
   "Backend & databases",
   "Security & pitfalls"
  ],
  "summary": "Separate code from configuration and fail fast when it is wrong.",
  "body": "<p>Separate code from configuration and fail fast when it is wrong.</p><h2>Validate at startup</h2><p>Check required variables when the app boots so a missing value stops the deploy, not a customer request.</p><h2>Keep defaults safe</h2><p>A missing setting should never fall back to debug mode or an open permission.</p><h2>Differ by environment only in config</h2><p>Production and staging should run identical code with different values.</p>"
 },
 {
  "slug": "backups-and-restores",
  "date": "2026-08-11",
  "read": 6,
  "title": "Backups You Have Never Restored Are Hopes",
  "tags": [
   "Backend & databases"
  ],
  "summary": "A backup is proven only when you have restored it.",
  "body": "<p>A backup is proven only when you have restored it.</p><h2>Test restores</h2><p>Schedule a regular restore into a scratch environment and verify the data.</p><h2>Know your targets</h2><p>Define how much data loss and how much downtime the business can accept, then back up accordingly.</p><h2>Protect the copies</h2><p>Keep backups in a separate account with restricted delete rights to survive a compromise.</p>"
 },
 {
  "slug": "code-review-habits",
  "date": "2026-08-08",
  "read": 6,
  "title": "Code Review Habits That Catch Real Bugs",
  "tags": [
   "AI & tools",
   "Security & pitfalls"
  ],
  "summary": "Review for risk first, style last.",
  "body": "<p>Review for risk first, style last.</p><h2>Start with the diff summary</h2><p>Read the description and tests before the code so you know the intent.</p><h2>Ask the hard questions</h2><p>What happens on failure, empty input, concurrent requests or an attacker?</p><h2>Keep reviews small</h2><p>Large changes get skimmed. Split work so each review fits in one sitting.</p>"
 }
]);
