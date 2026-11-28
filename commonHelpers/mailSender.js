const nodemailer = require("nodemailer");
const logger = require("../utils/logger");

// Without these, nodemailer waits up to 2 minutes when the mail server can't be reached
// (e.g. Render's free plan blocks outgoing SMTP), and the HTTP request hangs with it.
const TIMEOUTS = {
  connectionTimeout: 10000, // ms to establish the connection
  greetingTimeout: 10000, // ms to wait for the server greeting after connecting
  socketTimeout: 15000, // ms of inactivity allowed on the connection
};

// Sends one email and resolves when it's accepted by the mail server. Throws on failure.
const sendMail = async (subscriberMail, letterSubject, letterHtml) => {
  const transporter = nodemailer.createTransport({
    service: process.env.NODEMAILER_SERVICE,
    auth: {
      user: process.env.NODEMAILER_USER,
      pass: process.env.NODEMAILER_PASSWORD,
    },
    ...TIMEOUTS,
  });

  const mailOptions = {
    from: process.env.NODEMAILER_USER,
    to: subscriberMail,
    subject: letterSubject,
    html: letterHtml,
  };

  return transporter.sendMail(mailOptions);
};

// Fire-and-forget: starts sending and returns immediately. Use it after the main work
// (saving a user, paying an order) is done, so a slow or broken mail server never
// delays the response. Failures are only logged.
const sendMailInBackground = (subscriberMail, letterSubject, letterHtml) => {
  sendMail(subscriberMail, letterSubject, letterHtml).catch((err) => {
    logger.error(`Failed to send email "${letterSubject}" to ${subscriberMail}`, err);
  });
};

module.exports = sendMail;
module.exports.sendMailInBackground = sendMailInBackground;
