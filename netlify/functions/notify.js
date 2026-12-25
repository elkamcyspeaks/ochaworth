// Emails for the Contact form, Become A Member form, and Become A Volunteer
// form — sent via Resend (https://resend.com), same as the newsletter signup
// confirmation in subscribe.js.
//
// Each submission sends two emails:
//   1. A courtesy confirmation to the person who filled out the form.
//   2. A branded team notification to the org inbox (ADMIN_EMAIL) with every
//      submitted field, so the team can read the message and reply directly.
//
// The three React forms (see ContactPage.tsx, BecomeMemberPage.tsx,
// BecomeVolunteerPage.tsx) call this AFTER their existing Netlify Forms
// submission already succeeded — that submission is still what makes each
// entry show up under Site configuration > Forms on Netlify, and is still
// the one thing that has to succeed for the visitor to see "sent" on the
// page. If these emails fail for any reason, they fail silently from the
// visitor's point of view — see the fire-and-forget fetch call in each page
// component.
//
// Environment variables used (Site configuration > Environment variables):
//
//   RESEND_API_KEY       same key already used by subscribe.js.
//   NOTIFICATIONS_FROM   (optional) the "from" address for these emails —
//                         falls back to NEWSLETTER_FROM if not set, so
//                         nothing new has to be added in Netlify for this to
//                         work.
//   FORM_NOTIFICATION_EMAIL (optional) where team notifications go — falls
//                         back to ochaworthlacdi@gmail.com.
//   SITE_URL              same optional var as subscribe.js.
//
// Replies to a visitor confirmation go to the org's real inbox via Resend's
// reply_to. Replies to a team notification go straight to the sender's email.
import { renderEmailShell, renderAdminEmail, escapeHtml } from "./lib/email.js";
import { allow, isAllowedOrigin, clientIp, tooManyRequests, IP_LIMIT, EMAIL_LIMIT, TEAM_ALERT_LIMIT } from "./lib/guard.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REPLY_TO = "ochaworthlacdi@gmail.com";
const ADMIN_EMAIL = process.env.FORM_NOTIFICATION_EMAIL || "ochaworthlacdi@gmail.com";
const MAX_FIELD = 5000;

const TEMPLATES = {
  contact: {
    subject: "We've received your message",
    heading: "Thanks for reaching out!",
    adminName: "contact message",
    adminHeading: "New contact message",
    adminIntro: "A new message came in through the website contact form.",
    fields: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "subject", label: "Subject" },
      { key: "message", label: "Message" },
      { key: "agreed", label: "Agreed to be contacted" },
    ],
    bodyHtml: (name) => `
      <p style="margin: 0 0 16px 0;">
        Hi ${name},
      </p>
      <p style="margin: 0 0 16px 0;">
        Thanks for getting in touch with the Ochaworth Leadership and
        Community Development Initiative. We've received your message and
        someone from our team will get back to you within 1–2 business days.
      </p>
      <p style="margin: 0;">
        Warmly,<br/>The Ochaworth Team
      </p>`,
  },
  "become-a-member": {
    subject: "Your membership application has been received",
    heading: "Welcome to the Ochaworth family!",
    adminName: "membership application",
    adminHeading: "New membership application",
    adminIntro: "Someone applied to become a member through the website.",
    fields: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "dob", label: "Date of birth" },
      { key: "occupation", label: "Occupation" },
      { key: "address", label: "Address" },
      { key: "country", label: "Country" },
      { key: "message", label: "Message" },
    ],
    bodyHtml: (name) => `
      <p style="margin: 0 0 16px 0;">
        Hi ${name},
      </p>
      <p style="margin: 0 0 16px 0;">
        Thank you for applying to become a member of the Ochaworth
        Leadership and Community Development Initiative. We've received
        your application, and our team will review it and follow up with
        next steps soon.
      </p>
      <p style="margin: 0 0 16px 0;">
        We believe generosity is the cornerstone of prosperity, and we're
        glad you want to be part of building that with us.
      </p>
      <p style="margin: 0;">
        Warmly,<br/>The Ochaworth Team
      </p>`,
  },
  "become-a-volunteer": {
    subject: "Thanks for applying to volunteer",
    heading: "Thank you for stepping up!",
    adminName: "volunteer application",
    adminHeading: "New volunteer application",
    adminIntro: "Someone applied to volunteer through the website.",
    fields: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "dob", label: "Date of birth" },
      { key: "occupation", label: "Occupation" },
      { key: "address", label: "Address" },
      { key: "country", label: "Country" },
      { key: "message", label: "Message" },
    ],
    bodyHtml: (name) => `
      <p style="margin: 0 0 16px 0;">
        Hi ${name},
      </p>
      <p style="margin: 0 0 16px 0;">
        Thank you for applying to volunteer with the Ochaworth Leadership
        and Community Development Initiative. Volunteers like you are the
        heart of everything we do. We've received your application, and
        our team will be in touch soon about next steps.
      </p>
      <p style="margin: 0;">
        Warmly,<br/>The Ochaworth Team
      </p>`,
  },
};

function clean(value) {
  return String(value ?? "").trim().slice(0, MAX_FIELD);
}

async function sendEmail(apiKey, payload) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    console.error("Resend API error:", res.status, data);
  }
  return res.ok;
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }
  if (!isAllowedOrigin(event)) {
    return { statusCode: 403, body: JSON.stringify({ error: "Forbidden" }) };
  }
  const ip = clientIp(event);
  if (!allow(`notify:ip:${ip}`, IP_LIMIT)) return tooManyRequests();

  let type = "";
  let email = "";
  let name = "";
  let submission = {};
  try {
    const parsed = JSON.parse(event.body || "{}");
    type = clean(parsed.type);
    email = clean(parsed.email);
    name = clean(parsed.name);
    submission = parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid request body" }) };
  }

  const template = TEMPLATES[type];
  if (!template) {
    return { statusCode: 400, body: JSON.stringify({ error: "Unknown notification type" }) };
  }
  if (!EMAIL_RE.test(email)) {
    return { statusCode: 400, body: JSON.stringify({ error: "A valid email is required" }) };
  }
  if (!allow(`notify:email:${email.toLowerCase()}`, EMAIL_LIMIT)) return tooManyRequests();

  const apiKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.NOTIFICATIONS_FROM || process.env.NEWSLETTER_FROM;
  const siteUrl = (process.env.SITE_URL || "https://ochaworth.com").replace(/\/$/, "");

  if (!apiKey || !fromAddress) {
    console.error("notify: missing RESEND_API_KEY or NEWSLETTER_FROM/NOTIFICATIONS_FROM env var");
    return { statusCode: 500, body: JSON.stringify({ error: "Notifications are not configured yet" }) };
  }

  const safeName = escapeHtml(name || "there");
  const confirmationHtml = renderEmailShell({
    siteUrl,
    heading: template.heading,
    bodyHtml: template.bodyHtml(safeName),
  });

  const rows = template.fields
    .map((f) => ({ label: f.label, value: clean(submission[f.key]) }))
    .filter((row) => row.value !== "");
  if (!rows.some((row) => row.label === "Name") && name) {
    rows.unshift({ label: "Name", value: name });
  }
  if (!rows.some((row) => row.label === "Email")) {
    rows.splice(1, 0, { label: "Email", value: email });
  }

  const adminHtml = renderAdminEmail({
    siteUrl,
    heading: template.adminHeading,
    intro: template.adminIntro,
    rows,
    replyToName: name || email,
    replyToEmail: email,
  });

  const senderLabel = name || email;
  const [confirmationOk, adminOk] = await Promise.all([
    sendEmail(apiKey, {
      from: fromAddress,
      to: [email],
      reply_to: REPLY_TO,
      subject: template.subject,
      html: confirmationHtml,
    }).catch((err) => {
      console.error("Error sending confirmation email:", err);
      return false;
    }),
    allow("team-alert:global", TEAM_ALERT_LIMIT)
      ? sendEmail(apiKey, {
          from: fromAddress,
          to: [ADMIN_EMAIL],
          reply_to: email,
          subject: `New ${template.adminName} from ${senderLabel}`,
          html: adminHtml,
        }).catch((err) => {
          console.error("Error sending team notification:", err);
          return false;
        })
      : Promise.resolve(false),
  ]);

  if (!confirmationOk && !adminOk) {
    return { statusCode: 502, body: JSON.stringify({ error: "Could not send confirmation email" }) };
  }
  return { statusCode: 200, body: JSON.stringify({ ok: true }) };
};
