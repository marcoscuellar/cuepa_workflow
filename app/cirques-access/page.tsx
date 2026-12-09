import type {Metadata} from "next";
import Link from "next/link";
import Logo from "../Logo";

export const metadata: Metadata = {
  title: "Sign in — CUEPA",
  description: "This page is private.",
  robots: {index: false, follow: false}
};

/* Same look as the hub sign-in at app.makingcuepa.com (Nov 13, 2026):
   Return-C logo, half teal-blue glow / half white, glow Sign in button.
   The greeting is rendered in Central time, then the script below switches it
   to the visitor's own clock so it always matches their time of day. */
function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-US", {hour: "numeric", hour12: false, timeZone: "America/Chicago"}).format(new Date())) % 24;
  if (h < 5) return "Good evening";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}


const css = `
.sx,.sx *{box-sizing:border-box}
.sx{min-height:100vh;display:flex;flex-direction:column;color:#080B0F;font-family:'Inter',system-ui,sans-serif!important;background:radial-gradient(60% 50% at 0% 70%,rgba(14,116,144,.22) 0%,rgba(247,248,248,0) 70%),radial-gradient(50% 45% at 100% 30%,rgba(45,212,191,.22) 0%,rgba(247,248,248,0) 70%),#F7F8F8}
.sx *{font-family:'Inter',system-ui,sans-serif!important}
.sx-top{padding:28px clamp(20px,5vw,56px)}
.sx-brand{display:inline-grid;justify-items:end;width:fit-content;text-decoration:none;line-height:1}
.sx-by{font-weight:500;text-transform:uppercase;letter-spacing:.2em;margin-right:-.2em;font-size:8px;margin-top:5px;color:#5E6670;white-space:nowrap}
.sx-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 20px 48px;text-align:center}
.sx-day{margin:0 0 16px;font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#0F766E}
.sx-mid h1{margin:0;font-size:clamp(34px,4.4vw,52px);font-weight:800;letter-spacing:-.04em;line-height:1.05;text-wrap:balance;max-width:16ch;color:#080B0F}
.sx-mid h1 .dot{color:#0F766E}
.sx-sub{margin:16px 0 40px;font-size:17px;line-height:1.55;color:#5E6670;max-width:40ch}
.sx-card{width:min(420px,100%);background:#FFFFFF;border-radius:26px;padding:32px;display:grid;gap:12px;text-align:left;box-shadow:0 2px 4px rgba(0,0,0,.05),0 12px 28px rgba(0,0,0,.10)}
.sx-card label{font-size:13px;font-weight:600;color:#5E6670}
.sx-card input[type=password]{font-size:16px;min-height:48px;padding:0 14px;border-radius:12px;border:0;background:#F7F8F8;color:#080B0F;outline:none}
.sx-card input[type=password]:focus{outline:2px solid #0E7490;outline-offset:2px}
.sx-card button{margin-top:4px;min-height:48px;border:0;border-radius:8px;background:radial-gradient(70% 140% at 92% 0%,rgba(196,122,62,.55) 0%,rgba(196,122,62,0) 100%),radial-gradient(80% 160% at 0% 100%,rgba(15,118,110,.9) 0%,rgba(15,118,110,0) 100%),#0E7490;color:#FFFFFF;font-size:16px;font-weight:700;cursor:pointer;box-shadow:0 1px 2px rgba(8,11,15,.18),0 6px 14px rgba(8,11,15,.18)}
.sx-card button:hover{background:radial-gradient(70% 140% at 92% 0%,rgba(196,122,62,.65) 0%,rgba(196,122,62,0) 100%),radial-gradient(80% 160% at 0% 100%,rgba(15,118,110,.95) 0%,rgba(15,118,110,0) 100%),#0B5F76}
.sx-card button:focus-visible{outline:3px solid #0E7490;outline-offset:3px}
.sx-err{margin:0;font-size:14px;line-height:1.45;color:#B42318}
.sx-help{margin:4px 0 0;font-size:13px;line-height:1.5;color:#5E6670}
.sx-help a{color:#0F766E;font-weight:600}
.sx-foot{display:flex;align-items:center;justify-content:center;gap:8px;padding:0 20px 28px;font-size:12px;color:#5E6670}
.sx-foot svg{width:14px;height:14px;flex:none;color:#0F766E}
`;

const clientGreeting = `(function(){try{var h=new Date().getHours(),p=h<5?"Good evening":h<12?"Good morning":h<17?"Good afternoon":"Good evening";var g=document.getElementById("sx-greet");if(g)g.textContent=p;var d=document.getElementById("sx-day");if(d)d.textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}catch(e){}})();`;

export default async function CirquesAccess({searchParams}: {searchParams: Promise<{next?: string; wrong?: string}>}) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/cirques-experience") ? sp.next : "/cirques-experience";
  const day = new Intl.DateTimeFormat("en-US", {weekday: "long", month: "long", day: "numeric", timeZone: "America/Chicago"}).format(new Date());
  return (
    <main className="sx">
      <style dangerouslySetInnerHTML={{__html: css}}/>
      <header className="sx-top">
        <Link href="/" className="sx-brand" aria-label="CUEPA by ELIPAN GROUP, home"><Logo dark size={14}/><span className="sx-by" aria-hidden="true">By ELIPAN GROUP</span></Link>
      </header>
      <section className="sx-mid">
        <p className="sx-day" id="sx-day" suppressHydrationWarning>{day}</p>
        <h1><span id="sx-greet" suppressHydrationWarning>{greeting()}</span>, Cirques Experience<span className="dot">.</span></h1>
        <p className="sx-sub">Your proposal and audit are ready.</p>
        <script dangerouslySetInnerHTML={{__html: clientGreeting}}/>
        <form className="sx-card" method="post" action="/api/cirques-access">
          <input type="hidden" name="next" value={next}/>
          <label htmlFor="cx-pw">Password</label>
          <input id="cx-pw" name="password" type="password" required autoComplete="current-password" autoFocus/>
          {sp.wrong ? <p role="alert" className="sx-err">That password didn’t work. Try again.</p> : null}
          <button type="submit">Open →</button>
          <p className="sx-help">Need the password? <a href="mailto:marcoscuellar@elipangroup.com">Email Marcos</a></p>
        </form>
      </section>
      <p className="sx-foot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Confidential · Private to Cirques Experience · CUEPA by ELIPAN GROUP</p>
    </main>
  );
}
