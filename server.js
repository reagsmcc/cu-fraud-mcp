const http = require("http");
const crypto = require("crypto");

// ─── Member Data ──────────────────────────────────────────────────────────────

const MEMBERS = {
  "0000602110": {
    id: "0000602110",
    name: "Lina Michael",
    email: "lina.michael@email.com",
    phone: "+1-614-555-0110",
    dob: "1993-11-13",
    age: 32,
    job: "Digital Marketing Freelancer",
    mothersMaidenName: "Carpenter",
    address: "1553 Franklin Park S, Columbus OH 43205",
    homeState: "OH",
    memberSince: "2019-12-02",
    passport: "919710704",
    driversLicense: "C6889072",
    accounts: [
      { number: "0060211001", type: "Checking", status: "Active", available: 547.43, current: 573.18 },
      { number: "0060211090", type: "Savings", status: "Active", available: null, current: null },
      { number: "0060211091", type: "Savings", status: "Active", available: null, current: null },
    ],
    cards: [
      { last4: "4780", type: "Visa ATM", status: "active" },
      { last4: "8762", type: "Visa Debit", status: "active" },
      { last4: "5052", type: "Mastercard Credit", status: "active" },
      { last4: "8895", type: "Mastercard Credit", status: "active" },
    ],
    typicalSpendStates: ["OH", "KY", "IN"],
    typicalTransactionRange: { min: 5, max: 300 },
    typicalActiveHours: "08:00-23:00",
  },
  "0001328560": {
    id: "0001328560",
    name: "Carly Yates",
    email: "carly.yates@email.com",
    phone: "+1-614-555-0156",
    dob: "1982-09-22",
    age: 43,
    job: "Professional",
    mothersMaidenName: "Gallagher",
    address: "315 E Long St, Unit 507EL, Columbus OH 43215",
    homeState: "OH",
    memberSince: "2010-04-10",
    passport: "919714958",
    driversLicense: "C5815395",
    accounts: [
      { number: "0132856090", type: "Debit", status: "Active", available: 4097.43, current: 4123.18 },
      { number: "0132856091", type: "Savings", status: "Active", available: null, current: null },
      { number: "0132856092", type: "Savings", status: "Active", available: null, current: null },
    ],
    cards: [
      { last4: "7907", type: "Visa Credit", status: "active" },
      { last4: "7909", type: "Visa Credit", status: "active" },
      { last4: "7908", type: "Visa Debit", status: "active" },
      { last4: "1138", type: "Visa ATM", status: "active" },
    ],
    typicalSpendStates: ["OH", "PA", "NY"],
    typicalTransactionRange: { min: 10, max: 800 },
    typicalActiveHours: "07:00-22:00",
  },
};

const TRANSACTIONS = {
    "0000602110": [
    { id: "100001", amount: 25.75, merchant: "Starbucks", category: "food", location: "Columbus OH", state: "OH", timestamp: "2023-03-10T08:00:00Z", card: "****8762", cardPresent: true, flagged: false, flagReason: null, status: "Pending" },
    { id: "100002", amount: 150.00, merchant: "Online Transfer", category: "transfer", location: "Online", state: "Online", timestamp: "2023-03-10T00:00:00Z", card: "****8762", cardPresent: false, flagged: false, flagReason: null, status: "Completed" },
    { id: "100003", amount: 12.50, merchant: "Starbucks", category: "food", location: "Columbus OH", state: "OH", timestamp: "2023-03-09T08:00:00Z", card: "****8762", cardPresent: true, flagged: false, flagReason: null, status: "Completed" },
    { id: "100004", amount: 100.00, merchant: "ATM Withdrawal", category: "ATM", location: "Columbus OH", state: "OH", timestamp: "2023-03-09T10:00:00Z", card: "****4780", cardPresent: true, flagged: false, flagReason: null, status: "Completed" },
    { id: "100005", amount: 400.00, merchant: "Direct Deposit", category: "deposit", location: "Columbus OH", state: "OH", timestamp: "2023-03-09T09:00:00Z", card: null, cardPresent: false, flagged: false, flagReason: null, status: "Completed", credit: true },
  ],
    "0001328560": [
    { id: "200001", amount: 25.75, merchant: "Starbucks", category: "food", location: "Columbus OH", state: "OH", timestamp: "2023-03-10T08:00:00Z", card: "****7908", cardPresent: true, flagged: false, flagReason: null, status: "Pending" },
    { id: "200002", amount: 1200.00, merchant: "Greenwich Street", category: "retail", location: "Columbus OH", state: "OH", timestamp: "2023-08-24T00:00:00Z", card: "****7908", cardPresent: true, flagged: true, flagReason: "Large purchase of $1,200 at unfamiliar merchant — verify with member", status: "Completed" },
    { id: "200003", amount: 100.00, merchant: "Online Transfer", category: "transfer", location: "Online", state: "Online", timestamp: "2023-04-03T00:00:00Z", card: "****7908", cardPresent: false, flagged: false, flagReason: null, status: "Completed" },
    { id: "200004", amount: 12.50, merchant: "Starbucks", category: "food", location: "Columbus OH", state: "OH", timestamp: "2023-04-02T08:00:00Z", card: "****7908", cardPresent: true, flagged: false, flagReason: null, status: "Completed" },
    { id: "200005", amount: 100.00, merchant: "ATM Withdrawal", category: "ATM", location: "Columbus OH", state: "OH", timestamp: "2023-04-02T10:00:00Z", card: "****1138", cardPresent: true, flagged: false, flagReason: null, status: "Completed" },
  ],
};

const FRAUD_ALERTS = {
  "0000602110": [
    { alertId: "ALT-1001", severity: "CRITICAL", type: "out_of_state", description: "ATM withdrawal of $1,800 in Las Vegas NV at 3:22AM — member's home state is OH", triggeredAt: "2025-03-18T03:22:00Z", relatedTransactions: ["100001"] },
    { alertId: "ALT-1002", severity: "HIGH", type: "velocity", description: "2 transactions in Las Vegas NV totaling $2,049.99 within 19 minutes at 3AM", triggeredAt: "2025-03-18T03:41:00Z", relatedTransactions: ["100001", "100002"] },
    { alertId: "ALT-1003", severity: "HIGH", type: "card_testing", description: "$0.01 card verification charge on Mastercard ****5052 — card testing pattern", triggeredAt: "2025-03-18T03:05:00Z", relatedTransactions: ["100003"] },
  ],
  "0001328560": [
    { alertId: "ALT-2001", severity: "HIGH", type: "high_risk_merchant", description: "Crypto exchange purchase of $420 on Visa ****7907 — not in member's spending history", triggeredAt: "2025-03-18T07:58:00Z", relatedTransactions: ["200002"] },
    { alertId: "ALT-2002", severity: "HIGH", type: "large_wire_transfer", description: "International wire transfer of $3,200 — first wire in 14 months", triggeredAt: "2025-03-18T08:14:00Z", relatedTransactions: ["200001"] },
    { alertId: "ALT-2003", severity: "MEDIUM", type: "card_testing", description: "$1.00 micro-transaction at 2:44AM on Visa ****7909", triggeredAt: "2025-03-18T02:44:00Z", relatedTransactions: ["200003"] },
  ],
};

const DISPUTES = {};
const VERIFICATION_CODES = {};

// ─── Tool Implementations ─────────────────────────────────────────────────────

function getMember(identifier) {
  const id = (identifier || "").trim();
  if (MEMBERS[id]) return MEMBERS[id];
  return Object.values(MEMBERS).find(
    m => m.email.toLowerCase() === (identifier || "").toLowerCase() ||
         m.phone.replace(/\D/g, "") === (identifier || "").replace(/\D/g, "") ||
         m.name.toLowerCase().includes((identifier || "").toLowerCase())
  ) || null;
}

function getFraudAlerts({ member_id }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const alerts = FRAUD_ALERTS[member.id] || [];
  const critical = alerts.filter(a => a.severity === "CRITICAL").length;
  const high = alerts.filter(a => a.severity === "HIGH").length;
  const riskLevel = critical > 0 ? "CRITICAL" : high >= 2 ? "HIGH" : high === 1 ? "MEDIUM" : "LOW";

  return {
    success: true,
    memberId: member.id,
    memberName: member.name,
    address: member.address,
    homeState: member.homeState,
    cards: member.cards,
    totalAlerts: alerts.length,
    criticalAlerts: critical,
    highAlerts: high,
    riskLevel,
    alerts,
  };
}

function getRecentTransactions({ member_id, limit = 5 }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const txns = (TRANSACTIONS[member.id] || []).slice(0, limit);
  const flaggedCount = txns.filter(t => t.flagged).length;

  return {
    success: true,
    memberId: member.id,
    memberName: member.name,
    homeState: member.homeState,
    transactionCount: txns.length,
    flaggedCount,
    transactions: txns.map(t => ({
      id: t.id,
      amount: `$${t.amount.toFixed(2)}`,
      merchant: t.merchant,
      category: t.category,
      location: t.location,
      card: t.card,
      timestamp: t.timestamp,
      cardPresent: t.cardPresent,
      flagged: t.flagged,
      flagReason: t.flagReason || null,
    })),
  };
}

function verifyMemberIdentity({ member_id, dob, mothers_maiden_name }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const checks = [];
  let passed = 0;
  let failed = 0;

  if (dob) {
    const match = dob.trim() === member.dob;
    checks.push({ field: "Date of Birth", match });
    match ? passed++ : failed++;
  }

  if (mothers_maiden_name) {
    const match = mothers_maiden_name.trim().toLowerCase() === member.mothersMaidenName.toLowerCase();
    checks.push({ field: "Mother's Maiden Name", match });
    match ? passed++ : failed++;
  }

  const verified = failed === 0 && passed > 0;

  return {
    success: true,
    memberId: member.id,
    memberName: member.name,
    verificationPassed: verified,
    checksPassed: passed,
    checksFailed: failed,
    checks,
    recommendation: verified
      ? "Identity verified. Safe to proceed with account actions."
      : "Verification failed. Do not proceed. Escalate to fraud team.",
  };
}

function freezeCard({ member_id, card_last4, reason }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const card = member.cards.find(c => c.last4 === card_last4);
  if (!card) return { success: false, error: `Card ending in ${card_last4} not found for this member.` };
  if (card.status === "frozen") return { success: false, error: `Card ****${card_last4} is already frozen.` };

  card.status = "frozen";

  return {
    success: true,
    memberId: member.id,
    memberName: member.name,
    card: `**** **** **** ${card_last4}`,
    cardType: card.type,
    previousStatus: "active",
    newStatus: "frozen",
    reason: reason || "Fraud investigation",
    frozenAt: new Date().toISOString(),
    message: `Card **** **** **** ${card_last4} (${card.type}) has been frozen. No new transactions will be authorized. Member will be notified by email and SMS.`,
  };
}

function unfreezeCard({ member_id, card_last4, reason }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const card = member.cards.find(c => c.last4 === card_last4);
  if (!card) return { success: false, error: `Card ending in ${card_last4} not found for this member.` };
  if (card.status === "active") return { success: false, error: `Card ****${card_last4} is already active.` };

  card.status = "active";

  return {
    success: true,
    memberId: member.id,
    memberName: member.name,
    card: `**** **** **** ${card_last4}`,
    cardType: card.type,
    previousStatus: "frozen",
    newStatus: "active",
    reason: reason || "Member verified — cleared",
    unfrozenAt: new Date().toISOString(),
    message: `Card **** **** **** ${card_last4} (${card.type}) has been reactivated. Member will be notified.`,
  };
}

function fileDispute({ member_id, transaction_id, reason }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const txn = (TRANSACTIONS[member.id] || []).find(t => t.id === transaction_id);
  if (!txn) return { success: false, error: `Transaction ${transaction_id} not found for this member.` };

  const disputeId = "DSP-" + Date.now();
  DISPUTES[disputeId] = { id: disputeId, memberId: member.id, transactionId: transaction_id, reason, status: "filed", filedAt: new Date().toISOString() };

  const provisionalCredit = txn.amount >= 50;

  return {
    success: true,
    disputeId,
    memberId: member.id,
    memberName: member.name,
    transaction: { id: txn.id, amount: `$${txn.amount.toFixed(2)}`, merchant: txn.merchant, location: txn.location, card: txn.card, timestamp: txn.timestamp },
    reason,
    status: "filed",
    estimatedResolution: "3-5 business days",
    provisionalCredit,
    provisionalCreditAmount: provisionalCredit ? `$${txn.amount.toFixed(2)}` : null,
    message: provisionalCredit
      ? `Dispute filed. A provisional credit of $${txn.amount.toFixed(2)} will be applied within 24 hours while we investigate.`
      : `Dispute filed. Investigation will be completed within 3-5 business days.`,
  };
}

function sendVerificationCode({ member_id, channel }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const validChannels = ["sms", "email"];
  if (!validChannels.includes((channel || "").toLowerCase())) {
    return { success: false, error: "Channel must be 'sms' or 'email'." };
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  VERIFICATION_CODES[member.id] = { code, expiresAt: Date.now() + 10 * 60 * 1000 };

  const destination = channel === "sms"
    ? member.phone.replace(/\d(?=\d{4})/g, "*")
    : member.email.replace(/(.{2})(.*)(@.*)/, "$1***$3");

  return {
    success: true,
    memberId: member.id,
    memberName: member.name,
    channel,
    sentTo: destination,
    expiresInMinutes: 10,
    message: `A 6-digit verification code has been sent to ${destination}. It expires in 10 minutes.`,
    demoCode: code,
  };
}

// ─── Tools ───────────────────────────────────────────────────────────────────

const TOOLS = [
  {
    name: "get_fraud_alerts",
    description: "Retrieve all active fraud alerts on a member's account. Returns severity, alert type, risk level, and related transactions.",
    inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID (e.g. 0000602110), name, email, or phone" } }, required: ["member_id"] },
  },
  {
    name: "get_recent_transactions",
    description: "Retrieve the most recent transactions on a member's account, including flagged suspicious ones with reasons.",
    inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, name, email, or phone" }, limit: { type: "integer", description: "Number of transactions to return (default 5)", default: 5 } }, required: ["member_id"] },
  },
  {
    name: "verify_member_identity",
    description: "Verify a member's identity using date of birth and mother's maiden name before taking any account action.",
    inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, name, email, or phone" }, dob: { type: "string", description: "Date of birth YYYY-MM-DD e.g. 1993-11-13" }, mothers_maiden_name: { type: "string", description: "Mother's maiden name" } }, required: ["member_id"] },
  },
  {
    name: "freeze_card",
    description: "Immediately freeze a specific card by last 4 digits to prevent new transactions.",
    inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, name, email, or phone" }, card_last4: { type: "string", description: "Last 4 digits of card to freeze e.g. 4780" }, reason: { type: "string", description: "Reason for freezing" } }, required: ["member_id", "card_last4", "reason"] },
  },
  {
    name: "unfreeze_card",
    description: "Reactivate a frozen card after the member is verified and the investigation is cleared.",
    inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, name, email, or phone" }, card_last4: { type: "string", description: "Last 4 digits of card to unfreeze" }, reason: { type: "string", description: "Reason for unfreezing" } }, required: ["member_id", "card_last4", "reason"] },
  },
  {
    name: "file_dispute",
    description: "File a fraud dispute for a specific transaction. Transactions over $50 receive a provisional credit within 24 hours.",
    inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, name, email, or phone" }, transaction_id: { type: "string", description: "Transaction ID e.g. 100001" }, reason: { type: "string", description: "Reason for the dispute" } }, required: ["member_id", "transaction_id", "reason"] },
  },
  {
    name: "send_verification_code",
    description: "Send a 6-digit one-time code to the member via SMS or email to confirm identity.",
    inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, name, email, or phone" }, channel: { type: "string", enum: ["sms", "email"], description: "Delivery channel: sms or email" } }, required: ["member_id", "channel"] },
  },
];

// ─── Tool Dispatch ────────────────────────────────────────────────────────────

function callTool(name, args) {
  if (args.memberId)          args.member_id           = args.memberId;
  if (args.transactionId)     args.transaction_id      = args.transactionId;
  if (args.cardLast4)         args.card_last4          = args.cardLast4;
  if (args.mothersMaidenName) args.mothers_maiden_name = args.mothersMaidenName;

  switch (name) {
    case "get_fraud_alerts":        return getFraudAlerts(args);
    case "get_recent_transactions": return getRecentTransactions(args);
    case "verify_member_identity":  return verifyMemberIdentity(args);
    case "freeze_card":             return freezeCard(args);
    case "unfreeze_card":           return unfreezeCard(args);
    case "file_dispute":            return fileDispute(args);
    case "send_verification_code":  return sendVerificationCode(args);
    default: return { error: `Unknown tool: ${name}` };
  }
}

// ─── MCP Handler ─────────────────────────────────────────────────────────────

function handleMcp(msg) {
  if (!msg || !msg.method) return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } };
  const { id, method, params } = msg;
  if (method === "initialize") return { jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "cu-fraud-mcp", version: "1.0.0" } } };
  if (method === "notifications/initialized") return null;
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    try {
      const result = callTool(params.name, params.arguments || {});
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }], isError: false } };
    } catch (e) {
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify({ error: e.message }) }], isError: true } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

// ─── Streamable HTTP Server ───────────────────────────────────────────────────

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Mcp-Session-Id, Last-Event-ID");
  res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", server: "cu-fraud-mcp", version: "1.0.0", tools: TOOLS.length }));
    return;
  }

  if (url.pathname === "/mcp") {
    if (req.method === "POST") {
      let body = "";
      req.on("data", c => body += c);
      req.on("end", () => {
        let msg;
        try { msg = body ? JSON.parse(body) : null; } catch (e) { res.writeHead(400); res.end(); return; }
        const sessionId = req.headers["mcp-session-id"] || crypto.randomUUID();
        const response = handleMcp(msg);
        res.writeHead(200, { "Content-Type": "application/json", "Mcp-Session-Id": sessionId });
        res.end(JSON.stringify(response || {}));
      });
      return;
    }
    if (req.method === "GET") {
      const sessionId = req.headers["mcp-session-id"] || crypto.randomUUID();
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive", "Mcp-Session-Id": sessionId, "X-Accel-Buffering": "no" });
      res.write(": connected\n\n");
      const ping = setInterval(() => { if (!res.writableEnded) res.write(": ping\n\n"); }, 20000);
      req.on("close", () => clearInterval(ping));
      return;
    }
  }

  res.writeHead(404); res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log(`\n🚨 Credit Union Fraud Detection MCP Server running`);
  console.log(`   Transport: Streamable HTTP (MCP 2025-03-26)`);
  console.log(`   Port     : ${PORT}`);
  console.log(`   Endpoint : http://localhost:${PORT}/mcp`);
  console.log(`   Health   : http://localhost:${PORT}/health`);
  console.log(`\n📦 Tools (${TOOLS.length}): ${TOOLS.map(t => t.name).join(", ")}`);
  console.log(`\n👤 Members: 0000602110 (Lina Michael), 0001328560 (Carly Yates)\n`);
});
