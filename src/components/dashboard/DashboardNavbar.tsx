import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, User, BookOpen, Settings, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";

const DashboardNavbar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { userProfile, userRole, signOut } = useAuth();

  // Get user's first name only
  const getFullName = () => {
    if (!userProfile?.full_name) return "User";
    return userProfile.full_name.split(" ")[0];
  };

  // Get initials for avatar
  const getInitials = () => {
    if (!userProfile?.full_name) return "U";
    const names = userProfile.full_name.split(" ");
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  // Get role display text
  const getRoleDisplay = () => {
    if (!userRole) return "Student";
    return userRole.charAt(0).toUpperCase() + userRole.slice(1);
  };

  // Handle logout
  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="h-16 glass border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search courses, lessons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 glass border-white/20 focus:border-primary"
          />
        </div>
      </div>

      {/* Profile Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger className="outline-none">
          <div className="flex items-center gap-3 hover:bg-white/5 rounded-xl px-3 py-2 transition-colors cursor-pointer">
            <div className="text-right">
              <p className="text-sm font-semibold">{getFullName()}</p>
              <p className="text-xs text-muted-foreground">{getRoleDisplay()}</p>
            </div>
            <Avatar className="w-10 h-10 border-2 border-primary">
              <AvatarFallback className="bg-gradient-to-br from-sky-400 to-violet-500 text-white font-semibold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56 glass-strong border-white/20 z-50 bg-card"
        >
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-white/10" />
          <Link to="/dashboard/your-courses">
            <DropdownMenuItem className="cursor-pointer hover:bg-white/10">
              <BookOpen className="w-4 h-4 mr-2" />
              <span>Your Courses</span>
            </DropdownMenuItem>
          </Link>
          <Link to="/dashboard/settings">
            <DropdownMenuItem className="cursor-pointer hover:bg-white/10">
              <Settings className="w-4 h-4 mr-2" />
              <span>Settings</span>
            </DropdownMenuItem>
          </Link>
          <DropdownMenuSeparator className="bg-white/10" />
          <DropdownMenuItem
            onClick={handleLogout}
            className="cursor-pointer hover:bg-destructive/10 text-destructive"
          >
            <LogOut className="w-4 h-4 mr-2" />
            <span>Logout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
};

export default DashboardNavbar;





















