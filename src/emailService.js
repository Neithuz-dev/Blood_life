import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS } = process.env;
  const port = Number(EMAIL_PORT);
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Email service is not configured. Set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASS.");
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port,
      secure: port === 465,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    });
  }
  return transporter;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function emailFrame({ preheader, title, content }) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f8f3ee;font-family:Arial,sans-serif;color:#292522">
  <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8f3ee;padding:28px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #eee5de">
        <tr><td style="padding:22px 28px;background:#a9162d;color:#fff;font-size:20px;font-weight:bold">Blood Life</td></tr>
        <tr><td style="padding:30px 28px">
          <h1 style="margin:0 0 18px;font-size:25px;line-height:1.3;color:#292522">${escapeHtml(title)}</h1>
          ${content}
        </td></tr>
        <tr><td style="padding:18px 28px;border-top:1px solid #eee5de;color:#777;font-size:12px">Blood Life · Every drop makes a difference.</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function actionLink(url, label) {
  return `<p style="margin:25px 0"><a href="${escapeHtml(url)}" style="display:inline-block;padding:13px 19px;background:#a9162d;color:#fff;text-decoration:none;border-radius:4px;font-weight:bold">${escapeHtml(label)}</a></p>`;
}

function siteUrl(path) {
  const baseUrl = (process.env.APP_BASE_URL || "http://localhost:5173").replace(/\/+$/, "");
  return `${baseUrl}${path}`;
}

export async function sendWelcomeEmail(donor) {
  const url = siteUrl("/profile");
  const fullName = escapeHtml(donor.fullName);
  const bloodGroup = escapeHtml(donor.bloodGroup);
  const district = escapeHtml(donor.district);
  const html = emailFrame({
    preheader: "Your Blood Life donor registration is confirmed.",
    title: "Welcome to Blood Life!",
    content: `<p style="font-size:15px;line-height:1.7">Hello ${fullName},</p>
      <p style="font-size:15px;line-height:1.7">Your donor registration is complete. Your profile is now part of our blood donation community.</p>
      <table role="presentation" cellspacing="0" cellpadding="0" style="margin:20px 0;background:#fbf6f1">
        <tr><td style="padding:12px 16px;color:#68615d">Blood group</td><td style="padding:12px 16px;font-weight:bold">${bloodGroup}</td></tr>
        <tr><td style="padding:12px 16px;color:#68615d">District</td><td style="padding:12px 16px;font-weight:bold">${district}</td></tr>
      </table>
      <p style="font-size:15px;line-height:1.7">Thank you for joining the community and being ready to help.</p>
      ${actionLink(url, "View your donor profile")}`,
  });
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: donor.email,
    subject: "Welcome to Blood Life – Donor Registration Successful!",
    text: `Hello ${donor.fullName}, your donor registration is complete. Blood group: ${donor.bloodGroup}. District: ${donor.district}. View your profile: ${url}`,
    html,
  });
}

export async function sendBloodRequestEmail(donor, request) {
  const url = siteUrl(`/requests/${request._id}`);
  const requiredDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeZone: "Asia/Kolkata",
  }).format(request.requiredDate);
  const details = [
    ["Blood group", request.bloodGroup],
    ["Location", `${request.district} · ${request.location}`],
    ["Hospital", request.hospitalName],
    ["Required units", request.unitsRequired],
    ["Required date", requiredDate],
    ["Contact person", request.contactPerson],
    ["Contact number", request.contactNumber],
  ].map(([label, value]) => `<tr><td style="padding:10px 12px;color:#68615d;border-bottom:1px solid #eee5de">${escapeHtml(label)}</td><td style="padding:10px 12px;font-weight:bold;border-bottom:1px solid #eee5de">${escapeHtml(value)}</td></tr>`).join("");
  const content = `<p style="font-size:15px;line-height:1.7">Hello ${escapeHtml(donor.fullName)},</p>
    <p style="font-size:15px;line-height:1.7">A new blood donation request matching your blood group has been received in your district.</p>
    <h2 style="margin:22px 0 10px;font-size:17px">Blood request details</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fbf6f1">${details}</table>
    <p style="font-size:15px;line-height:1.7">Your donation could help save someone&apos;s life. If you are available to donate, please visit Blood Life and respond to this request.</p>
    ${actionLink(url, "View blood request")}
    <p style="font-size:14px;line-height:1.7">Thank you for being part of Blood Life!<br>Regards,<br>Blood Life Team</p>`;
  const html = emailFrame({
    preheader: `${request.bloodGroup} blood is needed in ${request.district}.`,
    title: `Urgent blood requirement – ${request.bloodGroup} in ${request.district}`,
    content,
  });
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: donor.email,
    subject: `Urgent Blood Requirement – ${request.bloodGroup} Blood Group in ${request.district}`,
    text: `Hello ${donor.fullName}, ${request.bloodGroup} blood is needed in ${request.district}. Hospital: ${request.hospitalName}. Required units: ${request.unitsRequired}. Required date: ${requiredDate}. Contact: ${request.contactPerson}, ${request.contactNumber}. View request: ${url}`,
    html,
  });
}
