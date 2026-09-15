"use client";

import Link from "@/components/ui/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  KeyRound,
  Lock,
  Mail,
  Shield,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { defaultTravelAgents, type TravelAgent } from "@/lib/data";

export default function AgentLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/agent";

  const [agentCredential, setAgentCredential] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!agentCredential.trim()) {
      setErrorMsg("Please enter your Agent Code or Email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/agent/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: agentCredential, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed. Check your credentials.");
      }

      router.push(returnTo);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Authentication error");
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickDemoLogin(agent: TravelAgent) {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/agent/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoAgentCode: agent.agentCode }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Demo login failed");
      }

      router.push(returnTo);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed demo login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="agent-login-page">
      <div className="agent-login-container">
        {/* Left / Top Branded Hero Panel */}
        <div className="agent-login-hero">
          <div className="login-hero-content">
            <Link href="/" className="login-brand">
              <span className="brand-mark">
                <Compass size={22} />
              </span>
              <span>SERENDIB <b>JOURNEYS</b></span>
            </Link>

            <div className="login-hero-text">
              <div className="hero-kicker">
                <Sparkles size={14} />
                <span>B2B TRAVEL TRADE PORTAL</span>
              </div>
              <h1>Dedicated Travel Agent & Partner Workspace</h1>
              <p>
                Private access for verified travel advisors, tour operators, and destination specialists.
                Register potential guests with custom packages, track budget limits, and manage real-time commissions.
              </p>

              <div className="hero-perks">
                <div className="perk-item">
                  <CheckCircle2 size={17} />
                  <span>Register client inquiries with packages & budget limits</span>
                </div>
                <div className="perk-item">
                  <CheckCircle2 size={17} />
                  <span>Real-time agent commission calculation (10%–15%)</span>
                </div>
                <div className="perk-item">
                  <CheckCircle2 size={17} />
                  <span>Dedicated ground handling & chauffeur guides across Sri Lanka</span>
                </div>
              </div>
            </div>

            <div className="login-hero-footer">
              <span>Notice: This is the separate Travel Agent Dashboard.</span>
              <Link href="/admin" className="admin-link">Are you an internal administrator? Go to Admin &rarr;</Link>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="agent-login-form-panel">
          <div className="form-inner">
            <div className="form-head">
              <h2>Sign In to Agent Portal</h2>
              <p>Enter your Agent Code or registered agency email address.</p>
            </div>

            {errorMsg && (
              <div className="login-error-alert" role="alert">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLogin} className="agent-login-form">
              <div className="field-group">
                <label htmlFor="agentCredential">Agent Code or Agency Email</label>
                <div className="input-with-icon">
                  <Mail size={17} className="input-icon" />
                  <input
                    id="agentCredential"
                    type="text"
                    required
                    placeholder="e.g. AGT-701 or sophia@ceylonheritagetravel.co.uk"
                    value={agentCredential}
                    onChange={(e) => setAgentCredential(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <div className="label-with-aside">
                  <label htmlFor="agentPassword">Password / Passcode</label>
                  <a href="#demo" className="field-hint-link">Forgot credentials?</a>
                </div>
                <div className="input-with-icon">
                  <Lock size={17} className="input-icon" />
                  <input
                    id="agentPassword"
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="button button-gold-submit"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Sign In to Dashboard"} <ArrowRight size={17} />
              </button>
            </form>

            {/* Quick Demo Agent Selector for Instant Testing */}
            <div className="demo-login-box" id="demo">
              <div className="demo-box-head">
                <KeyRound size={15} />
                <span>Instant Evaluation: Select Demo Agent Profile</span>
              </div>
              <p className="demo-box-sub">
                Click any partner profile below to sign in instantly without typing credentials:
              </p>

              <div className="demo-agent-cards">
                {defaultTravelAgents.map((agent) => (
                  <button
                    key={agent.agentCode}
                    type="button"
                    className="demo-agent-card"
                    onClick={() => handleQuickDemoLogin(agent)}
                    disabled={loading}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={agent.avatar} alt={agent.name} className="demo-avatar" />
                    <div className="demo-info">
                      <div className="demo-name-row">
                        <strong>{agent.name}</strong>
                        <span className="demo-tier">{agent.tier}</span>
                      </div>
                      <span className="demo-agency">{agent.agencyName} ({agent.country})</span>
                      <div className="demo-meta">
                        <span>Code: <b>{agent.agentCode}</b></span>
                        <span>Commission: <b>{agent.commissionRate}%</b></span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="login-subfooter">
              <span>Return to <Link href="/">Serendib Journeys Home</Link></span>
              <span>·</span>
              <a href="mailto:trade@serendibjourneys.lk">Apply for B2B Agency Partnership</a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
