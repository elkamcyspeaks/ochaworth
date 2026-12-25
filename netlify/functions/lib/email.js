// Shared email "design system" for every confirmation email Ochaworth sends
// (newsletter signup, contact form, become-a-member, become-a-volunteer).
//
// This is the one place that defines what these emails look like: a soft
// cream background, a rounded white card with a yellow top accent bar, a dark
// green hero block with the logo and a serif heading, a clean white body, a
// yellow pill button, and a dark green footer with contact details and
// outlined social buttons — matching the live site's own
// --green-dark/--green-mid/--yellow colors.
//
// Written as an HTML table layout with inline styles on purpose — that's not
// old-fashioned taste, it's what email clients (Outlook especially) actually
// render reliably. Modern CSS like flexbox/grid or external stylesheets get
// silently dropped by many inboxes.
//
// Each function file (subscribe.js, notify.js) imports renderEmailShell(...)
// from here and only supplies the heading/body/subject text that's specific
// to that email. If the colors, logo, social links, or overall layout ever
// need to change, this is the one file to edit — every email picks it up.

export const COLORS = {
  greenDark: "#0D2B1D",
  greenMid: "#1B3A2B",
  greenLight: "#2A5C40",
  yellow: "#F5C842",
  yellowDark: "#D4A820",
  cream: "#F5F0E8",
  line: "#E8E4DA",
  text: "#333333",
  textMuted: "#6B7280",
};

export const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://web.facebook.com/owlacdi" },
  { label: "Instagram", href: "https://www.instagram.com/ocha.worthlacdi?stkn=MXdubGFwejlkNGlkYg==" },
  { label: "X (Twitter)", href: "https://x.com/ochaworthlacdi?s=11" },
  // No YouTube link here on purpose — Ochaworth doesn't have a real one set
  // up yet (it's a placeholder "#" in the site's content). Add it here the
  // same way as the others above once there's a real link to use.
];

export const CONTACT = {
  email: "ochaworthlacdi@gmail.com",
  phone: "(+234) 0808 065 5923",
  phoneHref: "tel:+2348080655923",
  address: "No. B5 Emerald Royal Plaza Zaramaganda-Rayfield Road Jos, Plateau State, Nigeria",
};

// Minimal HTML-escaping for values that come from a visitor (e.g. their name)
// before they're dropped into the email HTML.
export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[ch]);
}

// Renders a website form submission as a branded team notification: same
// shell as the visitor emails, with the submitted fields in a neat table and
// a button to reply straight to the sender.
export function renderAdminEmail({ siteUrl, heading, intro, rows, replyToName, replyToEmail }) {
  const fieldsHtml = rows
    .map(
      (row) => `
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid ${COLORS.line}; vertical-align: top; width: 150px;">
                    <span style="font-family: Arial, Helvetica, sans-serif; font-size: 11px; font-weight: bold; letter-spacing: 0.8px; text-transform: uppercase; color: ${COLORS.textMuted};">${escapeHtml(row.label)}</span>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid ${COLORS.line}; vertical-align: top; font-family: Arial, Helvetica, sans-serif; font-size: 15px; line-height: 1.6; color: ${COLORS.greenDark}; overflow-wrap: anywhere; white-space: pre-wrap;">${escapeHtml(row.value)}</td>
                </tr>`,
    )
    .join("");

  const bodyHtml = `
      <p style="margin: 0 0 20px 0;">${escapeHtml(intro)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
        ${fieldsHtml}
      </table>`;

  return renderEmailShell({
    siteUrl,
    heading,
    bodyHtml,
    ctaText: replyToEmail ? `Reply to ${escapeHtml(replyToName || "sender")}` : "Open Website",
    ctaHref: replyToEmail ? `mailto:${replyToEmail}` : siteUrl,
  });
}

// heading: plain text, rendered as the big serif <h1>
// bodyHtml: pre-built inner HTML for the body paragraphs (already escaped by
//           the caller where needed) — lets each email have more than one
//           paragraph without this function needing to know about that.
// ctaText / ctaHref: the yellow button's label and link.
// siteUrl: already-normalized (no trailing slash) base URL, used for the logo.
export function renderEmailShell({ heading, bodyHtml, ctaText = "Visit Our Website", ctaHref, siteUrl }) {
  const logoUrl = `${siteUrl}/images/uploads/logo-full-original.png`;
  const href = ctaHref || siteUrl;

  const socialButtons = SOCIAL_LINKS.map(
    (s) => `
                  <td style="padding: 0 4px 8px 4px;">
                    <a href="${s.href}" style="display: inline-block; padding: 8px 18px; border: 1px solid #4A6B58; border-radius: 999px; color: #FFFFFF; font-family: Arial, Helvetica, sans-serif; font-size: 12px; font-weight: bold; letter-spacing: 0.2px; text-decoration: none;">
                      ${s.label}
                    </a>
                  </td>`,
  ).join("");

  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: ${COLORS.cream}; -webkit-text-size-adjust: 100%;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${COLORS.cream};">
      <tr>
        <td align="center" style="padding: 36px 16px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 600px; max-width: 100%; background-color: #ffffff; border-radius: 22px; overflow: hidden; border: 1px solid ${COLORS.line};">

            <!-- Top accent bar -->
            <tr>
              <td bgcolor="${COLORS.yellow}" style="background-color: ${COLORS.yellow}; height: 6px; line-height: 6px; font-size: 6px;">&nbsp;</td>
            </tr>

            <!-- Hero: logo + heading on dark green -->
            <tr>
              <td align="center" bgcolor="${COLORS.greenDark}" style="background-color: ${COLORS.greenDark}; padding: 40px 40px 38px 40px;">
                <img src="${logoUrl}" alt="Ochaworth" width="170" style="display: block; max-width: 170px; height: auto; border: 0; margin: 0 auto 26px auto;"/>
                <h1 style="margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 30px; line-height: 1.28; font-weight: bold; color: #FFFFFF;">
                  ${heading}
                </h1>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 20px auto 0 auto;">
                  <tr>
                    <td bgcolor="${COLORS.yellow}" style="background-color: ${COLORS.yellow}; width: 48px; height: 3px; line-height: 3px; font-size: 3px;">&nbsp;</td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 40px 44px 8px 44px;">
                <div style="font-family: Arial, Helvetica, sans-serif; font-size: 15px; line-height: 1.75; color: ${COLORS.text};">
                  ${bodyHtml}
                </div>
              </td>
            </tr>

            <!-- CTA button -->
            <tr>
              <td align="center" style="padding: 20px 44px 44px 44px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto;">
                  <tr>
                    <td align="center" bgcolor="${COLORS.yellow}" style="background-color: ${COLORS.yellow}; border-radius: 999px;">
                      <a href="${href}" style="display: inline-block; padding: 15px 40px; font-family: Arial, Helvetica, sans-serif; font-size: 14px; font-weight: bold; line-height: 1.4; letter-spacing: 0.3px; color: ${COLORS.greenDark}; text-decoration: none; border-radius: 999px;">
                        ${ctaText}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td bgcolor="${COLORS.greenDark}" style="background-color: ${COLORS.greenDark}; padding: 32px 40px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" style="padding-bottom: 20px;">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto;">
                        <tr>${socialButtons}</tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="border-top: 1px solid #2C4A3A; padding-top: 20px;">
                      <p style="margin: 0 0 4px 0; font-family: Georgia, 'Times New Roman', serif; font-size: 14px; font-weight: bold; line-height: 1.5; color: ${COLORS.yellow};">
                        Ochaworth Leadership and Community Development Initiative
                      </p>
                      <p style="margin: 0 0 8px 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: #A9BDB1;">
                        ${CONTACT.address}
                      </p>
                      <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: #A9BDB1;">
                        <a href="mailto:${CONTACT.email}" style="color: #FFFFFF; text-decoration: none;">${CONTACT.email}</a>
                        <span style="color: #4A6B58;">&nbsp;&bull;&nbsp;</span>
                        <a href="${CONTACT.phoneHref}" style="color: #FFFFFF; text-decoration: none;">${CONTACT.phone}</a>
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
