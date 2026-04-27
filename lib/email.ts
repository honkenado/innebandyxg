import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

type SendTeamInviteEmailArgs = {
  to: string;
  inviteUrl: string;
  teamName: string;
  roleLabel: string;
};

export async function sendTeamInviteEmail({
  to,
  inviteUrl,
  teamName,
  roleLabel,
}: SendTeamInviteEmailArgs) {
  return resend.emails.send({
    from: "Floorball XG <onboarding@resend.dev>",
    to,
    subject: `Du är inbjuden till ${teamName}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h1>Du är inbjuden till ${teamName}</h1>
        <p>Du har blivit inbjuden som <strong>${roleLabel}</strong>.</p>
        <p>Klicka på länken nedan för att acceptera inbjudan:</p>
        <p>
          <a href="${inviteUrl}" style="display:inline-block;padding:12px 18px;background:#22c55e;color:#ffffff;text-decoration:none;border-radius:10px;">
            Gå med i laget
          </a>
        </p>
        <p>Om knappen inte fungerar kan du kopiera länken:</p>
        <p>${inviteUrl}</p>
      </div>
    `,
  });
}