// Add a new article by adding an object to this list. Newest first.
window.ARTICLES = [
{
  slug:"sql-injection-in-orm-code", date:"2026-11-18", read:6,
  title:"SQL Injection Still Happens in ORM Code",
  tags:["Security & pitfalls","Backend & databases"],
  summary:"An ORM does not make raw queries safe. Three patterns that still leak, and how to spot them in review.",
  body:`<p>Teams often assume that using an ORM removes SQL injection from the threat model. It removes most of it. The remaining risk sits in the places where developers drop to raw SQL or build query fragments from strings.</p>
<h2>Pattern 1: string-built filters</h2>
<p>Interpolating user input into a <code>WHERE</code> clause bypasses parameter binding entirely.</p>
<pre><code>// unsafe
db.query(\`SELECT * FROM users WHERE email = '\${email}'\`)

// safe
db.query("SELECT * FROM users WHERE email = $1", [email])</code></pre>
<h2>Pattern 2: dynamic ORDER BY</h2>
<p>Column names cannot be bound as parameters. Accept a sort key only from an allowlist and map it to a known column.</p>
<h2>Pattern 3: raw fragments inside builders</h2>
<p>Helpers such as <code>whereRaw</code> accept a string. Treat every call as raw SQL and require bindings for each value.</p>
<h2>What to check in review</h2>
<ul><li>Search the codebase for raw query helpers and read each call site.</li><li>Confirm every user-controlled value is a bound parameter.</li><li>Run the app's database role with least privilege so a leak does less damage.</li></ul>`
},
{
  slug:"reviewing-ai-generated-code", date:"2026-11-10", read:5,
  title:"A Review Checklist for AI-Generated Code",
  tags:["AI & tools","Security & pitfalls"],
  summary:"AI assistants write plausible code fast. This checklist catches the mistakes that plausible code hides.",
  body:`<p>AI coding tools produce code that compiles and looks reasonable. That is exactly why mistakes slip through. Review generated code with the same suspicion you would give an unfamiliar dependency.</p>
<h2>Verify what it assumed</h2>
<ul><li>Does every imported package exist, and is it the one you intended?</li><li>Are the API calls real for the version you use?</li><li>Did it invent configuration keys or environment variables?</li></ul>
<h2>Check the unhappy paths</h2>
<p>Generated code usually handles the success case well. Look for missing input validation, swallowed errors, and absent timeouts on network calls.</p>
<h2>Never paste secrets</h2>
<p>Prompts and context can be logged. Keep keys, tokens and customer data out of anything you send to a tool.</p>
<h2>Write the test first</h2>
<p>A failing test you wrote yourself is the most reliable specification you can hand to an assistant, and the fastest way to see that its answer is wrong.</p>`
},
{
  slug:"database-index-traps", date:"2026-11-02", read:7,
  title:"Four Database Index Traps That Slow Production",
  tags:["Backend & databases"],
  summary:"Indexes help until they do not. Four common mistakes that make queries slower, not faster.",
  body:`<p>An index is a trade: faster reads for slower writes and more storage. These four mistakes turn that trade against you.</p>
<h2>1. Wrong column order in a composite index</h2>
<p>An index on <code>(created_at, user_id)</code> cannot efficiently serve a query that filters only by <code>user_id</code>. Put the most selective, most frequently filtered column first.</p>
<h2>2. Functions on indexed columns</h2>
<pre><code>-- cannot use an index on email
SELECT * FROM users WHERE lower(email) = 'a@b.com';</code></pre>
<p>Either store normalized values or create an expression index.</p>
<h2>3. Indexing low-cardinality columns</h2>
<p>A boolean column splits rows into two huge groups. The planner often ignores such an index.</p>
<h2>4. Never checking the plan</h2>
<p>Run <code>EXPLAIN ANALYZE</code> on the real query with realistic data volume. Guessing is how these traps ship.</p>`
}
];
