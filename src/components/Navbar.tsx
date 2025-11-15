import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, GraduationCap } from "lucide-react";
import { Button } from "./ui/button";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <GraduationCap className="w-8 h-8 text-primary group-hover:glow-cyan transition-all duration-300" />
            <span className="text-2xl font-bold gradient-text">EduVerse</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className={`transition-all duration-300 hover:text-primary ${
                isActive("/") ? "text-primary" : "text-foreground"
              }`}
            >
              Home
            </Link>
            <Link
              to="/contact"
              className={`transition-all duration-300 hover:text-primary ${
                isActive("/contact") ? "text-primary" : "text-foreground"
              }`}
            >
              Contact
            </Link>
            <Link
              to="/career"
              className={`transition-all duration-300 hover:text-primary ${
                isActive("/career") ? "text-primary" : "text-foreground"
              }`}
            >
              Career
            </Link>
            <Link
              to="/my-team"
              className={`transition-all duration-300 hover:text-primary ${
                isActive("/my-team") ? "text-primary" : "text-foreground"
              }`}
            >
              My Team
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link to="/login/student">
              <Button variant="outline" className="glass border-primary/50 hover:border-primary hover:bg-primary/10">
                Login
              </Button>
            </Link>
            <Link to="/signup/student">
              <Button className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-lg hover:shadow-primary/50 transition-all duration-300">
                Sign Up
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-4 animate-fade-in">
            <Link
              to="/"
              className="block py-2 hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/contact"
              className="block py-2 hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Contact
            </Link>
            <Link
              to="/career"
              className="block py-2 hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Career
            </Link>
            <Link
              to="/my-team"
              className="block py-2 hover:text-primary transition-colors"
              onClick={() => setIsOpen(false)}
            >
              My Team
            </Link>
            <div className="flex flex-col gap-2 pt-4">
              <Link to="/login/student" onClick={() => setIsOpen(false)}>
                <Button variant="outline" className="w-full glass border-primary/50">
                  Login
                </Button>
              </Link>
              <Link to="/signup/student" onClick={() => setIsOpen(false)}>
                <Button className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
