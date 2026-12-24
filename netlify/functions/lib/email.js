// Shared email "design system" for every confirmation email Ochaworth sends
// (newsletter signup, contact form, become-a-member, become-a-volunteer).
//
// This is the one place that defines what these emails look like: a white
// card on a soft cream background, a full-width dark green header with the
// logo and a thin yellow accent line, a serif heading, a body text block, a
// yellow "Visit Our Website" button, and a simple cream footer with the
// organisation's contact details and social links — matching the live site's
// own --green-dark/--green-mid/--yellow colors.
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

// heading: plain text, rendered as the big serif <h1>
// bodyHtml: pre-built inner HTML for the body paragraphs (already escaped by
//           the caller where needed) — lets each email have more than one
//           paragraph without this function needing to know about that.
// ctaText / ctaHref: the yellow button's label and link.
// siteUrl: already-normalized (no trailing slash) base URL, used for the logo.
export function renderEmailShell({ heading, bodyHtml, ctaText = "Visit Our Website", ctaHref, siteUrl }) {
  const logoUrl = `${siteUrl}/images/uploads/logo-full-original.png`;
  const href = ctaHref || siteUrl;

  const socialLinks = SOCIAL_LINKS.map(
    (s) => `
                <a href="${s.href}" style="color: ${COLORS.greenMid}; font-family: Arial, Helvetica, sans-serif; font-size: 12px; font-weight: bold; text-decoration: none; padding: 0 8px;">${s.label}</a>`,
  ).join(`<span style="color: #C9C2B4; font-size: 12px;">&bull;</span>`);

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
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 600px; max-width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid ${COLORS.line};">

            <!-- Header -->
            <tr>
              <td align="center" bgcolor="${COLORS.greenDark}" style="background-color: ${COLORS.greenDark}; padding: 30px 24px;">
                <img src="${logoUrl}" alt="Ochaworth" width="180" style="display: block; max-width: 180px; height: auto; border: 0;"/>
              </td>
            </tr>

            <!-- Accent line -->
            <tr>
              <td bgcolor="${COLORS.yellow}" style="background-color: ${COLORS.yellow}; height: 4px; line-height: 4px; font-size: 4px;">&nbsp;</td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 40px 44px 24px 44px;">
                <h1 style="margin: 0 0 18px 0; font-family: Georgia, 'Times New Roman', serif; font-size: 27px; line-height: 1.3; font-weight: bold; color: ${COLORS.greenDark};">
                  ${heading}
                </h1>
                <div style="font-family: Arial, Helvetica, sans-serif; font-size: 15px; line-height: 1.7; color: ${COLORS.text};">
                  ${bodyHtml}
                </div>
              </td>
            </tr>

            <!-- CTA button -->
            <tr>
              <td align="left" style="padding: 8px 44px 40px 44px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" bgcolor="${COLORS.yellow}" style="background-color: ${COLORS.yellow}; border-radius: 999px;">
                      <a href="${href}" style="display: inline-block; padding: 14px 32px; font-family: Arial, Helvetica, sans-serif; font-size: 14px; font-weight: bold; line-height: 1.4; color: ${COLORS.greenDark}; text-decoration: none; border-radius: 999px;">
                        ${ctaText}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td bgcolor="${COLORS.cream}" style="background-color: ${COLORS.cream}; padding: 28px 44px; border-top: 1px solid ${COLORS.line};">
                <p style="margin: 0 0 4px 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; font-weight: bold; line-height: 1.6; color: ${COLORS.greenDark};">
                  Ochaworth Leadership and Community Development Initiative
                </p>
                <p style="margin: 0 0 14px 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: ${COLORS.textMuted};">
                  ${CONTACT.address}
                </p>
                <p style="margin: 0 0 16px 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: ${COLORS.textMuted};">
                  <a href="mailto:${CONTACT.email}" style="color: ${COLORS.greenMid}; text-decoration: none;">${CONTACT.email}</a>
                  <span style="color: #C9C2B4;">&nbsp;&bull;&nbsp;</span>
                  <a href="${CONTACT.phoneHref}" style="color: ${COLORS.greenMid}; text-decoration: none;">${CONTACT.phone}</a>
                </p>
                <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: ${COLORS.textMuted};">
                  Follow us:${socialLinks}
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
