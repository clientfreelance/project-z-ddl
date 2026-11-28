import { SignIn, SignOut } from "./sign-in";
import { adminAccess } from "@/lib/admin-access";
import Dashboard from "./dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Registration dashboard | Diona Digital Labs", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const access = await adminAccess();
  return <main className="wrap section admin">
    <a href="/">Diona Digital Labs</a>
    <h1 style={{marginBlock:"1.25rem",fontSize:"clamp(2rem,6vw,4rem)"}}>Registration dashboard</h1>
    {access === "allowed" ? <><SignOut/><Dashboard/></> :
      access === "anonymous" ? <SignIn/> :
      <p>{access === "unconfigured" ? "The registration dashboard is awaiting administrator configuration." : "Your account does not have administrator access."}</p>}
  </main>;
}
