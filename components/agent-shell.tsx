"use client";

import Link from "@/components/ui/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  Compass,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { defaultTravelAgents, type TravelAgent } from "@/lib/data";
import { RegisterGuestModal } from "@/components/agent/register-guest-modal";

const AGENT_NAV = [
  { label: "Overview Dashboard", href: "/agent", icon: LayoutDashboard },
  { label: "Potential Guests", href: "/agent/guests", icon: Users },
  { label: "Packages & Wholesale Rates", href: "/agent/packages", icon: Package },
];

export function AgentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [activeAgent, setActiveAgent] = useState<TravelAgent>(defaultTravelAgents[0]);
  const [demoAgents, setDemoAgents] = useState<TravelAgent[]>(defaultTravelAgents);
  const [agentDropdownOpen, setAgentDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  // Fetch or check active session on mount
  useEffect(() => {
    fetch("/api/agent/auth")
      .then((res) => res.json())
      .then((data) => {
        if (data.agent) {
          setActiveAgent(data.agent);
        } else if (data.demoAgents && data.demoAgents.length > 0) {
          // If not logged in and on an agent page other than login, redirect to /agent/login
          if (pathname !== "/agent/login" && !pathname.startsWith("/agent/login")) {
            // Default demo fallback or redirect
            setActiveAgent(data.demoAgents[0]);
          }
        }
        if (data.demoAgents) {
          setDemoAgents(data.demoAgents);
        }
      })
      .catch(() => {
        // Fallback
        setActiveAgent(defaultTravelAgents[0]);
      });
  }, [pathname]);

  async function handleSwitchDemoAgent(agent: TravelAgent) {
    setActiveAgent(agent);
    setAgentDropdownOpen(false);
    try {
      await fetch("/api/agent/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoAgentCode: agent.agentCode }),
      });
      router.refresh();
    } catch {
      // ignore
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/agent/auth", { method: "DELETE" });
      router.push("/agent/login");
    } catch {
      router.push("/agent/login");
    }
  }

  // If on login page, don't render the main agent dashboard chrome
  if (pathname === "/agent/login") {
    return <>{children}</>;
  }

  return (
    <div className="agent-shell">
      {/* Top Banner & Header */}
      <header className="agent-header">
        <div className="agent-header-container">
          <div className="agent-header-left">
            <Link href="/agent" className="agent-brand">
              <span className="agent-brand-mark">
                <Compass size={20} strokeWidth={2} />
              </span>
              <div className="agent-brand-copy">
                <span className="brand-title">SERENDIB</span>
                <span className="brand-badge">AGENT PORTAL</span>
              </div>
            </Link>

            {/* Desktop Navigation Tabs */}
            <nav className="agent-nav desktop-only" aria-label="Agent portal navigation">
              {AGENT_NAV.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`agent-nav-link ${isActive ? "active" : ""}`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="agent-header-right">
            {/* Quick Register CTA */}
            <button
              type="button"
              className="button button-gold-agent header-register-btn"
              onClick={() => setRegisterModalOpen(true)}
              title="Register Potential Guest"
            >
              <Plus size={16} />
              <span className="header-register-text-desktop">Register Potential Guest</span>
              <span className="header-register-text-mobile">Register</span>
            </button>

            {/* Active Agent Profile Widget & Switcher */}
            <div className="agent-user-menu-wrapper">
              <button
                type="button"
                className="agent-user-btn"
                onClick={() => setAgentDropdownOpen(!agentDropdownOpen)}
                aria-expanded={agentDropdownOpen}
                aria-label="Agent profile & account settings"
              >
                <span className="agent-avatar">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={activeAgent.avatar} alt={activeAgent.name} />
                </span>
                <div className="agent-user-text desktop-only">
                  <span className="agent-name">{activeAgent.name}</span>
                  <span className="agent-agency">
                    {activeAgent.agencyName} · <b className="tier-tag">{activeAgent.tier}</b>
                  </span>
                </div>
                <ChevronDown size={14} className="desktop-only" />
              </button>

              {/* Dropdown Menu */}
              {agentDropdownOpen && (
                <>
                  <div
                    className="agent-dropdown-backdrop"
                    onClick={() => setAgentDropdownOpen(false)}
                  />
                  <div className="agent-dropdown-panel">
                    <div className="agent-dropdown-header">
                      <p className="agent-signed-in-as">Logged in as Travel Partner</p>
                      <strong>{activeAgent.agencyName}</strong>
                      <div className="agent-partner-stats">
                        <span>Code: <b>{activeAgent.agentCode}</b></span>
                        <span>Tier: <b>{activeAgent.tier}</b></span>
                        <span>Commission: <b>{activeAgent.commissionRate}%</b></span>
                      </div>
                    </div>

                    <div className="agent-dropdown-section">
                      <span className="dropdown-label">Switch Demo Partner Profile:</span>
                      {demoAgents.map((ag) => (
                        <button
                          key={ag.agentCode}
                          type="button"
                          className={`demo-switch-btn ${ag.agentCode === activeAgent.agentCode ? "active" : ""}`}
                          onClick={() => handleSwitchDemoAgent(ag)}
                        >
                          <UserCheck size={14} />
                          <div>
                            <strong>{ag.name}</strong>
                            <small>{ag.agencyName} ({ag.tier} · {ag.commissionRate}%)</small>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="agent-dropdown-footer">
                      <Link href="/" className="dropdown-link" target="_blank">
                        <ExternalLink size={14} />
                        <span>View Public Website</span>
                      </Link>
                      <button
                        type="button"
                        className="dropdown-link logout-link"
                        onClick={handleLogout}
                      >
                        <LogOut size={14} />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className="icon-button mobile-only agent-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle agent navigation menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="agent-mobile-menu">
            <nav className="agent-mobile-nav">
              {AGENT_NAV.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`agent-mobile-nav-link ${isActive ? "active" : ""}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                className="button button-gold-agent mobile-cta"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRegisterModalOpen(true);
                }}
              >
                <Plus size={16} />
                <span>Register Potential Guest</span>
              </button>

              {/* Mobile Agent Info & Actions */}
              <div className="agent-mobile-menu-footer">
                <div className="agent-mobile-user-info">
                  <span className="agent-avatar">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={activeAgent.avatar} alt={activeAgent.name} />
                  </span>
                  <div className="agent-mobile-user-text">
                    <strong>{activeAgent.name}</strong>
                    <small>{activeAgent.agencyName} ({activeAgent.tier} · {activeAgent.commissionRate}%)</small>
                  </div>
                </div>

                <div className="agent-mobile-actions">
                  <Link href="/" className="dropdown-link" target="_blank" onClick={() => setMobileMenuOpen(false)}>
                    <ExternalLink size={15} />
                    <span>View Public Website</span>
                  </Link>
                  <button
                    type="button"
                    className="dropdown-link logout-link"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut size={15} />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Agent Content Area */}
      <main className="agent-main-content">{children}</main>

      {/* Global Register Potential Guest Modal */}
      <RegisterGuestModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        activeAgent={activeAgent}
        onGuestRegistered={() => {
          router.refresh();
        }}
      />
    </div>
  );
}
