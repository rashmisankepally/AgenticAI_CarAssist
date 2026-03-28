import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Car, LogOut, User } from "lucide-react";
import { motion } from "framer-motion";

export function Navbar() {
  const { user, isAuthenticated, login, logout, isLoading } = useAuth();

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group outline-none">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
            <Car className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            Car<span className="text-primary">Matcher</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {!isLoading && (
            isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 text-secondary-foreground text-sm font-medium">
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt={user.firstName || 'User'} className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <User className="w-4 h-4 text-muted-foreground" />
                  )}
                  <span>{user?.firstName || user?.username || 'Driver'}</span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-destructive/20"
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={login}
                className="px-6 py-2.5 rounded-full font-semibold bg-foreground text-background shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0"
              >
                Log In
              </button>
            )
          )}
        </div>
      </div>
    </motion.header>
  );
}
