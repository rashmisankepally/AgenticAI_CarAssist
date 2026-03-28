import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Gauge, Settings, Droplet } from "lucide-react";
import type { CarMatch } from "@workspace/api-client-react";

interface CarMatchCardProps {
  match: CarMatch;
  index: number;
  isTopMatch?: boolean;
}

export function CarMatchCard({ match, index, isTopMatch = false }: CarMatchCardProps) {
  // Determine color based on match score
  const scoreColor = match.matchScore >= 90 ? "bg-emerald-500" : 
                     match.matchScore >= 75 ? "bg-primary" : 
                     match.matchScore >= 60 ? "bg-amber-500" : "bg-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className={`
        relative overflow-hidden rounded-2xl bg-card border transition-all duration-300
        ${isTopMatch 
          ? "border-primary shadow-xl shadow-primary/10 md:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-2" 
          : "border-border/50 hover:border-border hover:shadow-lg"}
      `}
    >
      {isTopMatch && (
        <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider rounded-full shadow-md">
          Top Match
        </div>
      )}

      {/* Image Area placeholder */}
      <div className={`relative bg-secondary/30 ${isTopMatch ? "h-64 lg:h-auto" : "h-48"}`}>
        {/* landing page hero scenic car landscape placeholder */}
        <img 
          src={`https://images.unsplash.com/photo-1550355291-bbee04a92027?w=800&h=600&fit=crop&q=80`} 
          alt={`${match.make} ${match.model}`}
          className="w-full h-full object-cover mix-blend-multiply opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
      </div>

      <div className="p-6 relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4 gap-4">
          <div>
            <h3 className="font-display text-2xl font-bold text-foreground leading-tight">
              {match.year} {match.make} {match.model}
            </h3>
            <p className="text-xl font-semibold text-primary mt-1">{match.priceRange}</p>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-3xl font-display font-black text-foreground">
              {match.matchScore}%
            </div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Match
            </div>
          </div>
        </div>

        {/* Score Bar */}
        <div className="w-full h-2 bg-secondary rounded-full mb-6 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${match.matchScore}%` }}
            transition={{ duration: 1, delay: 0.5 + (index * 0.1) }}
            className={`h-full ${scoreColor} rounded-full`}
          />
        </div>

        <p className="text-muted-foreground leading-relaxed mb-6 flex-grow">
          {match.description}
        </p>

        <div className="grid grid-cols-3 gap-4 mb-6 pt-4 border-t border-border/50">
          <div className="flex flex-col gap-1 items-center text-center">
            <Settings className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm font-medium">{match.bodyStyle}</span>
          </div>
          <div className="flex flex-col gap-1 items-center text-center">
            <Droplet className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm font-medium">{match.fuelType}</span>
          </div>
          <div className="flex flex-col gap-1 items-center text-center">
            <Gauge className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm font-medium">{match.fuelEconomy || "N/A"}</span>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-border/50">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Pros
            </h4>
            <ul className="flex flex-wrap gap-2">
              {match.pros.map((pro, i) => (
                <li key={i} className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                  {pro}
                </li>
              ))}
            </ul>
          </div>
          
          {match.cons && match.cons.length > 0 && (
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-2 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-destructive" /> Cons
              </h4>
              <ul className="flex flex-wrap gap-2">
                {match.cons.map((con, i) => (
                  <li key={i} className="px-2.5 py-1 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
                    {con}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
