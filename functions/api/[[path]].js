const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });

const fail = (message, status = 400) => json({ error: message }, status);
const now = () => Math.floor(Date.now() / 1000);
const uuid = () => crypto.randomUUID();

function cookieValue(request, name) {
  const source = request.headers.get("cookie") || "";
  const entry = source.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : "";
}

function cookieHeader(value, maxAge, secure = true) {
  return `anwar_admin=${encodeURIComponent(value)}; Path=/; HttpOnly; ${secure ? "Secure; " : ""}SameSite=Strict; Max-Age=${maxAge}`;
}

async function sha256(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map(v => v.toString(16).padStart(2, "0")).join("");
}

async function rateAllowed(db, key, limit, windowSeconds) {
  const stamp = now();
  await db.prepare(`INSERT INTO rate_limits(bucket,count,window_start) VALUES(?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET
      count=CASE WHEN window_start <= ? THEN 1 ELSE count+1 END,
      window_start=CASE WHEN window_start <= ? THEN excluded.window_start ELSE window_start END`)
    .bind(key, stamp, stamp - windowSeconds, stamp - windowSeconds).run();
  const row = await db.prepare("SELECT count FROM rate_limits WHERE bucket=?").bind(key).first();
  return (row?.count || 0) <= limit;
}

async function requireAdmin(request, env) {
  const token = cookieValue(request, "anwar_admin");
  if (!token || token.length < 32) return false;
  const hash = await sha256(token);
  const session = await env.DB.prepare("SELECT token_hash FROM admin_sessions WHERE token_hash=? AND expires_at>?")
    .bind(hash, now()).first();
  return Boolean(session);
}

function validOrigin(request, url) {
  const origin = request.headers.get("origin");
  return !origin || origin === url.origin;
}

async function readBody(request, maxBytes = 12000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("Request is too large.");
  try { return JSON.parse(text); } catch { throw new Error("Invalid JSON."); }
}

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function emailOk(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function publicData(env) {
  const [projects, reviews] = await Promise.all([
    env.DB.prepare("SELECT id,slug,title,category,description,tags,url,visual FROM projects WHERE published=1 ORDER BY sort_order ASC").all(),
    env.DB.prepare("SELECT id,name,relationship,message,created_at FROM reviews WHERE status='approved' ORDER BY created_at DESC LIMIT 12").all()
  ]);
  return { projects: projects.results.map(p => ({...p, tags: safeTags(p.tags)})), reviews: reviews.results };
}

function safeTags(value) {
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.slice(0,8) : []; }
  catch { return []; }
}

const knowledge = [
  { keys: ["who are you","about","anwar","introduce"], answer: "Anwar Abbas is a student in the ICS programme and a developer/builder based in Balochistan, Pakistan. He is interested in web development, product thinking, and practical automation." },
  { keys: ["skill","skills","what can","services","work"], answer: "Anwar is developing skills in web development, interface design, product thinking, AI-assisted workflows, and creative problem-solving. For a specific project, use the contact form to share its requirements." },
  { keys: ["sixora","studio","company"], answer: "Sixora Technologies is a small technology studio exploring web experiences, digital services, and product ideas. Visit https://portfolio.sixoratechnologies.wuaze.com/." },
  { keys: ["dawn","school"], answer: "Dawn Public School is a school website project focused on presenting the school's community, admissions information, achievements, and updates. Visit https://dawn-public-school.pages.dev/." },
  { keys: ["notreal","automation","youtube","video"], answer: "NotReal AI is an experimental, free-first content workflow exploring research, scripting, narration, visuals, and repeatable video production. It is an experiment, not a claimed finished commercial product." },
  { keys: ["contact","email","hire","reach"], answer: "You can contact Anwar at sixoratechnologies@gmail.com. Include a short description of your idea, expected outcome, and timeline." },
  { keys: ["education","study","grade","ics"], answer: "Anwar is currently studying in Grade 11 in the ICS programme. He has completed Matric with 94%." }
];

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/?/, "");
  const method = request.method.toUpperCase();

  if (!env.DB) return fail("Database is not configured yet.", 503);

  if (method === "GET" && path === "public") {
    try { return json(await publicData(env)); } catch { return fail("Public content is temporarily unavailable.", 503); }
  }

  if (!validOrigin(request, url)) return fail("Cross-origin request blocked.", 403);

  if (method === "POST" && path === "contact") {
    let body;
    try { body = await readBody(request, 5000); } catch (e) { return fail(e.message); }
    if (clean(body.website, 200)) return json({ ok: true });
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    if (!await rateAllowed(env.DB, "contact:" + await sha256(ip), 4, 3600)) return fail("Too many messages. Please try again later.", 429);
    const name = clean(body.name, 80), email = clean(body.email, 160), subject = clean(body.subject, 120), message = clean(body.message, 3000);
    if (name.length < 2 || !emailOk(email) || message.length < 20) return fail("Please provide a name, valid email, and message of at least 20 characters.");
    await env.DB.prepare("INSERT INTO messages(id,name,email,subject,message) VALUES(?,?,?,?,?)")
      .bind(uuid(), name, email, subject, message).run();
    return json({ ok: true, message: "Thanks — your message has been received." }, 201);
  }

  if (method === "POST" && path === "reviews") {
    let body;
    try { body = await readBody(request, 3000); } catch (e) { return fail(e.message); }
    if (clean(body.website, 200)) return json({ ok: true });
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    if (!await rateAllowed(env.DB, "review:" + await sha256(ip), 3, 86400)) return fail("Review limit reached. Please try again tomorrow.", 429);
    const name = clean(body.name, 70), relationship = clean(body.relationship, 80), message = clean(body.message, 500);
    if (name.length < 2 || relationship.length < 2 || message.length < 15) return fail("Please complete all fields. Reviews must be at least 15 characters.");
    await env.DB.prepare("INSERT INTO reviews(id,name,relationship,message) VALUES(?,?,?,?)")
      .bind(uuid(), name, relationship, message).run();
    return json({ ok: true, message: "Thank you. Your review is waiting for moderation." }, 201);
  }

  if (method === "POST" && path === "ask") {
    let body;
    try { body = await readBody(request, 1000); } catch (e) { return fail(e.message); }
    const question = clean(body.question, 240).toLowerCase();
    if (question.length < 2) return fail("Please enter a question.");
    const match = knowledge.find(item => item.keys.some(key => question.includes(key)));
    return json({
      answer: match?.answer || "I can answer questions about Anwar, his listed projects, current studies, skills, and contact details. For anything more specific, please send a message using the contact form.",
      source: "curated-portfolio-knowledge"
    });
  }

  if (method === "POST" && path === "admin/login") {
    let body;
    try { body = await readBody(request, 1000); } catch (e) { return fail(e.message); }
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    if (!await rateAllowed(env.DB, "login:" + await sha256(ip), 6, 900)) return fail("Too many attempts. Try again in 15 minutes.", 429);
    if (!env.ADMIN_PASSWORD || typeof body.password !== "string") return fail("Admin authentication is not configured.", 503);
    const [provided, expected] = await Promise.all([sha256(body.password), sha256(env.ADMIN_PASSWORD)]);
    let mismatch = provided.length ^ expected.length;
    for (let i = 0; i < Math.max(provided.length, expected.length); i++) mismatch |= (provided.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
    if (mismatch !== 0) return fail("Invalid credentials.", 401);
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
    const hash = await sha256(token), expires = now() + 60 * 60 * 12;
    await env.DB.prepare("INSERT INTO admin_sessions(token_hash,expires_at) VALUES(?,?)").bind(hash, expires).run();
    return json({ ok: true }, 200, { "set-cookie": cookieHeader(token, 60 * 60 * 12, url.protocol === "https:") });
  }

  if (method === "POST" && path === "admin/logout") {
    const token = cookieValue(request, "anwar_admin");
    if (token) await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await sha256(token)).run();
    return json({ ok: true }, 200, { "set-cookie": cookieHeader("", 0, url.protocol === "https:") });
  }

  if (path.startsWith("admin/")) {
    if (!await requireAdmin(request, env)) return fail("Authentication required.", 401);
    if (method === "GET" && path === "admin/dashboard") {
      const [projects, reviews, messages] = await Promise.all([
        env.DB.prepare("SELECT * FROM projects ORDER BY sort_order ASC").all(),
        env.DB.prepare("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 100").all(),
        env.DB.prepare("SELECT * FROM messages ORDER BY created_at DESC LIMIT 100").all()
      ]);
      return json({
        projects: projects.results.map(p => ({...p, tags: safeTags(p.tags)})),
        reviews: reviews.results,
        messages: messages.results,
        counts: {
          projects: projects.results.length,
          pendingReviews: reviews.results.filter(r => r.status === "pending").length,
          unreadMessages: messages.results.filter(m => m.status === "unread").length
        }
      });
    }

    const reviewMatch = path.match(/^admin\/reviews\/([\w-]+)$/);
    if (reviewMatch && method === "PATCH") {
      let body; try { body = await readBody(request, 500); } catch (e) { return fail(e.message); }
      if (!["approved","rejected","pending"].includes(body.status)) return fail("Invalid review status.");
      await env.DB.prepare("UPDATE reviews SET status=? WHERE id=?").bind(body.status, reviewMatch[1]).run();
      return json({ ok: true });
    }

    const messageMatch = path.match(/^admin\/messages\/([\w-]+)$/);
    if (messageMatch && method === "PATCH") {
      let body; try { body = await readBody(request, 500); } catch (e) { return fail(e.message); }
      if (!["read","unread","archived"].includes(body.status)) return fail("Invalid message status.");
      await env.DB.prepare("UPDATE messages SET status=? WHERE id=?").bind(body.status, messageMatch[1]).run();
      return json({ ok: true });
    }

    const projectMatch = path.match(/^admin\/projects(?:\/([\w-]+))?$/);
    if (projectMatch && method === "POST") {
      let body; try { body = await readBody(request, 5000); } catch (e) { return fail(e.message); }
      const title = clean(body.title, 100), slug = clean(body.slug, 100).toLowerCase().replace(/[^a-z0-9-]/g, "-");
      const category = clean(body.category, 100), description = clean(body.description, 1000);
      const tags = Array.isArray(body.tags) ? body.tags.slice(0,8).map(t => clean(t,30)).filter(Boolean) : [];
      const projectUrl = clean(body.url, 400), visual = clean(body.visual, 40) || "project";
      if (title.length < 2 || slug.length < 2 || !category || description.length < 10) return fail("Title, slug, category, and a meaningful description are required.");
      if (projectUrl && !/^https:\/\//i.test(projectUrl)) return fail("Project links must use HTTPS.");
      const id = projectMatch[1] || uuid();
      const sortOrder = Number.isFinite(Number(body.sort_order)) ? Math.max(0, Math.min(999, Number(body.sort_order))) : 99;
      const published = body.published === false || body.published === 0 ? 0 : 1;
      await env.DB.prepare(`INSERT INTO projects(id,slug,title,category,description,tags,url,visual,sort_order,published)
        VALUES(?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,title=excluded.title,category=excluded.category,
        description=excluded.description,tags=excluded.tags,url=excluded.url,visual=excluded.visual,
        sort_order=excluded.sort_order,published=excluded.published,updated_at=CURRENT_TIMESTAMP`)
        .bind(id,slug,title,category,description,JSON.stringify(tags),projectUrl,visual,sortOrder,published).run();
      return json({ ok: true, id });
    }
    if (projectMatch && method === "DELETE" && projectMatch[1]) {
      await env.DB.prepare("DELETE FROM projects WHERE id=?").bind(projectMatch[1]).run();
      return json({ ok: true });
    }
    return fail("Admin route not found.", 404);
  }

  return fail("Not found.", 404);
}

export async function onRequest(context) {
  try {
    return await handle(context.request, context.env);
  } catch (error) {
    console.error("Portfolio API error:", error?.message || "unknown");
    return fail("The request could not be completed. Please try again.", 500);
  }
}
