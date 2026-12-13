"use node";

import { v } from "convex/values";
import { createTransport } from "nodemailer";
import { internalAction } from "./_generated/server";

export const sendVerification = internalAction({
  args: { to: v.string(), url: v.string() },
  handler: async (_ctx, { to, url }) => {
    await createTransport(process.env.SMTP_URL).sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject: "Verify your PingChat email",
      text: `Confirm your email address to finish signing up:\n\n${url}\n`,
    });
  },
});
