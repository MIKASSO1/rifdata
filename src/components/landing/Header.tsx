import { useState, useEffect } from "react";
import { Lock, Menu, X } from "lucide-react"; // حيدت Headphones و Users
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Languages", to: "/languages" },
  { label: "Quality", to: "/quality" },
  { label: "Insights", to: "/insights" },
];

export const Header = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Transparent at the top so the page gradient flows continuously behind
  // the header; solid cream (no border, no shadow) once scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setOpen(false); }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${scrolled ? "bg-[#f5f1ea]" : "bg-transparent"}`}
    >
      {/* Main Nav Row */}
      <div className="container flex h-16 md:h-20 items-center justify-between gap-4 w-full min-w-0">
        {/* Logo */}
        <Link to="/" className="flex items-center group shrink-0">
          <span
            className="select-none"
            style={{
              fontFamily: '"Pacifico", "Brush Script MT", cursive',
              fontWeight: 400,
              lineHeight: 1.15,
              fontSize: "1.45rem",
              letterSpacing: "0.005em",
            }}
          >
            <span className="text-[#0B1F33]">Rif</span>
            <span className="text-[#0B1F33]">Data</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-3">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative px-2 py-1 text-sm font-medium tracking-tight transition-colors ${
                  active ? "text-[#0a0a0a]" : "text-[#0a0a0a]/70 hover:text-[#0a0a0a]"
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block">
          <Button variant="emerald" size="default" asChild>
            <Link to="/contact">Get in Touch</Link>
          </Button>
        </div>

        <button
          className="lg:hidden text-[#0a0a0a] min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2 shrink-0"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden bg-[#f5f1ea] border-t border-[#0a0a0a]/10 shadow-[0_18px_36px_-20px_rgba(10,10,10,0.3)] animate-fade-in max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain">
          <nav className="container py-6 flex flex-col gap-1 w-full min-w-0">
            {navItems.map((item) => {
              const active =
                location.pathname === item.to ||
                (item.to !== "/" && location.pathname.startsWith(`${item.to}/`));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`text-lg font-medium py-3 min-h-[48px] flex items-center gap-2 break-words ${
                    active ? "text-[#0a0a0a]" : "text-[#0a0a0a]/80"
                  }`}
                >
                  {item.label}
                  {item.to === "/quality" && (
                    <Lock size={14} className="text-[#0a0a0a]/40 shrink-0" aria-hidden />
                  )}
                </Link>
              );
            })}
            <Button variant="emerald" asChild className="mt-2">
              <Link to="/contact" onClick={() => setOpen(false)}>
                Get in Touch
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
};
