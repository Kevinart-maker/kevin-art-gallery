"use server";

import { Resend } from "resend";
import { z } from "zod";
import WelcomeEmail from "@/emails/WelcomeEmail";
import React from "react";


const schema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export async function subscribeAction(formData: FormData) {
  const email = formData.get("email");
  
  // 1. Validate the input
  const validatedFields = schema.safeParse({
    email,
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.email?.[0] || "Invalid email",
    };
  }

  const userEmail = validatedFields.data.email;

  try {
    // 2. Add to Loops (Audience Management)
    if (process.env.LOOPS_API_KEY) {
      const loopsRes = await fetch("https://app.loops.so/api/v1/contacts/create", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.LOOPS_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userEmail,
          source: "Portfolio Website",
        }),
      });
      // 409 = already subscribed, which is fine
      if (!loopsRes.ok && loopsRes.status !== 409) {
        console.error("Loops error:", loopsRes.status, await loopsRes.text());
      }
    }

    // 3. Send Welcome Email via Resend
    if (process.env.RESEND_API_KEY) {
      // created here, not at module load, so a missing key never crashes the page
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error: sendError } = await resend.emails.send({
        from: "Kevin <hello@kevinodeyemi.com>",
        to: userEmail,
        subject: "Welcome to the Newsletter!",
        react: React.createElement(WelcomeEmail),
      });
      // Resend returns errors instead of throwing, so check explicitly
      if (sendError) {
        console.error("Resend error:", sendError);
        return { error: "Couldn't send your welcome email. Please try again." };
      }
    } else {
      console.log(`[Newsletter Mock] Subscribed: ${userEmail}`);
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    return { success: true };
  } catch (error) {
    console.error("Subscription error:", error);
    return { error: "Something went wrong. Please try again later." };
  }
}
