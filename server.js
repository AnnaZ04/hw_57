const http = require('http');
const url = require('url');
const querystring = require('querystring');

const PORT = process.env.PORT || 3000;
const MAX_BODY_SIZE = 1024 * 1024;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createPage(title, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(title)}</title>
</head>
<body>
${content}
</body>
</html>`;
}

function createSimplePage(title, description) {
  return createPage(
    title,
    `<h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(description)}</p>`
  );
}

function sendHtml(res, statusCode, html) {
  const body = Buffer.from(html, "utf8");

  res.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": body.length,
    "X-Content-Type-Options": "nosniff",
  });

  res.end(body);
}

function sendError(res, statusCode, message) {
  sendHtml(res, statusCode, createSimplePage(message, message));
}

const pages = {
  "/": {
    title: "Home",
    description: "Welcome to the Home Page",
  },
  "/about": {
    title: "About",
    description: "Learn more about us",
  },
  "/contact": {
    title: "Contact",
    description: "Get in touch",
  },
};

function handleGet(req, res, pathname) {
  const page = pages[pathname];

  if (!page) {
    sendError(res, 404, "Page Not Found");
    return;
  }

  const html = createSimplePage(page.title, page.description);
  sendHtml(res, 200, html);
}

function createSubmittedPage(name, email) {
  return createPage(
    "Form Submitted",
    `<h1>Form Submitted</h1>
<p>Name: ${escapeHtml(name)}</p>
<p>Email: ${escapeHtml(email)}</p>`
  );
}

function readRequestBody(req, res, callback) {
  let body = "";
  let receivedBytes = 0;

  req.on("data", (chunk) => {
    receivedBytes += chunk.length;

    if (receivedBytes > MAX_BODY_SIZE) {
      sendError(res, 413, "Payload Too Large");
      req.destroy();
      return;
    }

    body += chunk;
  });

  req.on("end", () => {
    callback(body);
  });
}

function handlePost(req, res, pathname) {
  if (pathname !== "/submit") {
    sendError(res, 404, "Page Not Found");
    return;
  }

  readRequestBody(req, res, (body) => {
    const formData = querystring.parse(body);

    const name = String(formData.name || "").trim();
    const email = String(formData.email || "").trim();

    if (!name || !email) {
      sendError(res, 400, "Invalid form data");
      return;
    }

    const html = createSubmittedPage(name, email);
    sendHtml(res, 200, html);
  });
}

const server = http.createServer((req, res) => {
  try {
    const parsedUrl = url.parse(req.url);
    const pathname = parsedUrl.pathname;

    if (req.method === "GET") {
      handleGet(req, res, pathname);
      return;
    }

    if (req.method === "POST") {
      handlePost(req, res, pathname);
      return;
    }

    sendHtml(
      res,
      405,
      createSimplePage("Method Not Allowed", "Method Not Allowed")
    );
  } catch (error) {
    console.error(error);
    sendError(res, 500, "Server Error");
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});