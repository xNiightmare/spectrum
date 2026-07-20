const fs = require("fs");
const https = require("https");
const path = require("path");

const root = path.resolve(__dirname, "..");
const reportPath = path.join(root, "reports", "live-form-delivery.json");
if (fs.existsSync(reportPath) && !process.argv.includes("--force")) {
  throw new Error("A live delivery test was already completed. Use --force to repeat it.");
}

const recipient = "acusticaspectrum@prodigy.net.mx";
const tests = [
  {
    name: "general",
    endpoint: "/contacto/contact.php",
    expectedLocation: "https://acusticaspectrum.com/contacto/redi.php",
    subject: "[PRUEBA PHPMailer 7] Formulario general",
  },
  {
    name: "ensayos",
    endpoint: "/ensayo/contacto/contact.php",
    expectedLocation: "https://acusticaspectrum.com/contacto/redi.php?tipo=ensayo",
    subject: "[PRUEBA PHPMailer 7] Formulario de ensayos",
  },
];

function request(method, requestPath, body = "", cookie = "") {
  return new Promise((resolve, reject) => {
    const headers = { "User-Agent": "AcusticaSpectrumDeliveryCheck/1.0" };
    if (cookie) headers.Cookie = cookie;
    if (body) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      headers["Content-Length"] = Buffer.byteLength(body);
    }
    const req = https.request(
      {
        hostname: "acusticaspectrum.com",
        port: 443,
        path: requestPath,
        method,
        headers,
        timeout: 30000,
      },
      (response) => {
        let content = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (content += chunk));
        response.on("end", () =>
          resolve({ status: response.statusCode, headers: response.headers, content })
        );
      }
    );
    req.on("timeout", () => req.destroy(new Error("Delivery test timed out.")));
    req.on("error", reject);
    req.end(body);
  });
}

(async () => {
  const results = [];
  for (const test of tests) {
    const getResponse = await request("GET", test.endpoint);
    const tokenMatch = getResponse.content.match(/name="csrf_token"\s+value="([a-f0-9]{64})"/i);
    const cookies = (getResponse.headers["set-cookie"] || [])
      .map((value) => value.split(";", 1)[0])
      .join("; ");
    if (getResponse.status !== 200 || !tokenMatch || !cookies) {
      throw new Error(`Could not initialize ${test.name} form.`);
    }

    const timestamp = new Date().toISOString();
    const body = new URLSearchParams({
      csrf_token: tokenMatch[1],
      company_website: "",
      fullname: "Prueba técnica autorizada",
      email: recipient,
      telephone: "5555670878",
      subject: test.subject,
      message:
        `Prueba técnica autorizada del formulario ${test.name}. ` +
        `Fecha UTC: ${timestamp}. No requiere respuesta.`,
      submit: "1",
    }).toString();
    const postResponse = await request("POST", test.endpoint, body, cookies);
    const location = postResponse.headers.location || "";
    const accepted =
      postResponse.status === 303 && location === test.expectedLocation;
    results.push({
      form: test.name,
      submittedAt: timestamp,
      subject: test.subject,
      status: postResponse.status,
      redirect: location,
      accepted,
    });
    if (!accepted) {
      throw new Error(`Live delivery was not accepted for ${test.name}.`);
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    recipient,
    completed: results.every((result) => result.accepted),
    results,
    note: "HTTP acceptance confirms the mail function returned success; inbox delivery must be confirmed by the recipient.",
  };
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`${results.length} live form submissions accepted by the server.`);
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
