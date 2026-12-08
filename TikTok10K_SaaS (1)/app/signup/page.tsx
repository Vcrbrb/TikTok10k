import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
export default function Signup(){return <main className="wrap"><nav className="nav"><Link className="brand" href="/">TikTok<span>10K</span></Link><Link href="/">Retour au site</Link></nav><AuthForm mode="signup"/></main>}