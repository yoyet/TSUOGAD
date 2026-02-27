import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { full_name, email, phone, role, issues, other_concerns, meeting_schedule } = await req.json();

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      console.log("RESEND_API_KEY not set, skipping email notification");
      return new Response(JSON.stringify({ message: "Email skipped - no API key" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const issuesList = issues?.length > 0 ? issues.join(", ") : "None selected";

    const htmlBody = `
      <h2>New OGAD Concern Report</h2>
      <p><strong>Name:</strong> ${full_name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Role:</strong> ${role}</p>
      <p><strong>Issues:</strong> ${issuesList}</p>
      ${other_concerns ? `<p><strong>Other Concerns:</strong> ${other_concerns}</p>` : ""}
      ${meeting_schedule ? `<p><strong>Preferred Meeting Schedule:</strong> ${meeting_schedule}</p>` : ""}
      <hr>
      <p><em>TSU Office of Gender and Development – Automated Notification</em></p>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "OGAD System <onboarding@resend.dev>",

        to: ["tsuogad@gmail.com"],
        subject: `New Concern Report from ${full_name}`,
        html: htmlBody,
      }),
    });

    const data = await res.json();
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
