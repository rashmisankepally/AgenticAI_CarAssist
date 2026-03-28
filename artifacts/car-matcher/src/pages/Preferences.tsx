import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@workspace/replit-auth-web";
import { useMatchCars } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { CarMatchCard } from "@/components/CarMatchCard";
import { ChevronRight, Settings2, AlertCircle, Loader2 } from "lucide-react";

// Form Validation Schema
const preferencesSchema = z.object({
  budget: z.string().min(1, "Please select a budget range"),
  bodyStyle: z.string().min(1, "Please select a body style"),
  fuelType: z.string().min(1, "Please select a fuel type"),
  primaryUse: z.string().min(1, "Please select your primary use case"),
  passengers: z.string().optional(),
  priorities: z.array(z.string()).max(3, "Select up to 3 priorities").optional(),
});

type PreferencesForm = z.infer<typeof preferencesSchema>;

const PRIORITY_OPTIONS = [
  { id: "fuel_economy", label: "Fuel Economy" },
  { id: "reliability", label: "Reliability" },
  { id: "performance", label: "Performance" },
  { id: "luxury", label: "Luxury" },
  { id: "cargo_space", label: "Cargo Space" },
  { id: "safety", label: "Safety" },
];

export default function Preferences() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const { mutate: getMatches, isPending, data: matchResults, error } = useMatchCars();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<PreferencesForm>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      priorities: []
    }
  });

  const selectedPriorities = watch("priorities") || [];

  // Protect route
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, authLoading, setLocation]);

  const onSubmit = (data: PreferencesForm) => {
    setHasSubmitted(true);
    getMatches({ data });
    // Scroll to top to see loading state/results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePriorityToggle = (id: string) => {
    if (selectedPriorities.includes(id)) {
      setValue("priorities", selectedPriorities.filter(p => p !== id), { shouldValidate: true });
    } else {
      if (selectedPriorities.length < 3) {
        setValue("priorities", [...selectedPriorities, id], { shouldValidate: true });
      }
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {!hasSubmitted || (!isPending && !matchResults) ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto"
            >
              <div className="text-center mb-10">
                <h1 className="text-4xl font-display font-extrabold text-foreground mb-4">
                  Configure Your Match
                </h1>
                <p className="text-lg text-muted-foreground">
                  Tell us what matters most, and we'll handle the rest.
                </p>
              </div>

              <div className="bg-card rounded-3xl p-6 sm:p-10 shadow-xl shadow-black/5 border border-border/50">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
                  
                  {/* Grid fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Budget */}
                    <div className="space-y-3">
                      <label className="text-sm font-bold uppercase tracking-wider text-foreground">Budget</label>
                      <select 
                        {...register("budget")}
                        className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground appearance-none font-medium"
                      >
                        <option value="">Select your budget</option>
                        <option value="under_20k">Under $20,000</option>
                        <option value="20k_40k">$20,000 – $40,000</option>
                        <option value="40k_60k">$40,000 – $60,000</option>
                        <option value="over_60k">Over $60,000</option>
                      </select>
                      {errors.budget && <p className="text-sm text-destructive mt-1">{errors.budget.message}</p>}
                    </div>

                    {/* Primary Use */}
                    <div className="space-y-3">
                      <label className="text-sm font-bold uppercase tracking-wider text-foreground">Primary Use</label>
                      <select 
                        {...register("primaryUse")}
                        className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground appearance-none font-medium"
                      >
                        <option value="">How will you use it?</option>
                        <option value="commuting">Daily Commuting</option>
                        <option value="family">Family Transport</option>
                        <option value="off_road">Off-Road / Adventure</option>
                        <option value="performance">Performance / Fun</option>
                        <option value="hauling">Hauling / Work</option>
                      </select>
                      {errors.primaryUse && <p className="text-sm text-destructive mt-1">{errors.primaryUse.message}</p>}
                    </div>

                    {/* Body Style */}
                    <div className="space-y-3">
                      <label className="text-sm font-bold uppercase tracking-wider text-foreground">Body Style</label>
                      <select 
                        {...register("bodyStyle")}
                        className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground appearance-none font-medium"
                      >
                        <option value="">Preferred style</option>
                        <option value="sedan">Sedan</option>
                        <option value="suv">SUV / Crossover</option>
                        <option value="truck">Truck</option>
                        <option value="coupe">Coupe</option>
                        <option value="convertible">Convertible</option>
                        <option value="minivan">Minivan</option>
                        <option value="hatchback">Hatchback</option>
                      </select>
                      {errors.bodyStyle && <p className="text-sm text-destructive mt-1">{errors.bodyStyle.message}</p>}
                    </div>
                  </div>

                  {/* Fuel Type */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold uppercase tracking-wider text-foreground">Fuel Type</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {["gasoline", "hybrid", "electric", "diesel"].map((type) => (
                        <label 
                          key={type}
                          className={`
                            relative flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200
                            ${watch("fuelType") === type 
                              ? 'border-primary bg-primary/5 text-primary' 
                              : 'border-border hover:border-primary/40 text-foreground'}
                          `}
                        >
                          <input type="radio" value={type} {...register("fuelType")} className="sr-only" />
                          <span className="font-semibold capitalize">{type}</span>
                        </label>
                      ))}
                    </div>
                    {errors.fuelType && <p className="text-sm text-destructive mt-1">{errors.fuelType.message}</p>}
                  </div>

                  {/* Passengers */}
                  <div className="space-y-4">
                    <label className="text-sm font-bold uppercase tracking-wider text-foreground">Passenger Capacity</label>
                    <div className="grid grid-cols-4 gap-3">
                      {["2", "4", "5", "7_plus"].map((cap) => (
                        <label 
                          key={cap}
                          className={`
                            relative flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200
                            ${watch("passengers") === cap 
                              ? 'border-primary bg-primary/5 text-primary' 
                              : 'border-border hover:border-primary/40 text-foreground'}
                          `}
                        >
                          <input type="radio" value={cap} {...register("passengers")} className="sr-only" />
                          <span className="font-semibold">{cap.replace('_plus', '+')}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Priorities */}
                  <div className="space-y-4 pt-4 border-t border-border/50">
                    <div className="flex justify-between items-end">
                      <label className="text-sm font-bold uppercase tracking-wider text-foreground">
                        Top Priorities <span className="text-muted-foreground font-normal normal-case">(Pick up to 3)</span>
                      </label>
                      <span className="text-sm font-medium text-primary">{selectedPriorities.length}/3</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {PRIORITY_OPTIONS.map((priority) => {
                        const isSelected = selectedPriorities.includes(priority.id);
                        const isDisabled = !isSelected && selectedPriorities.length >= 3;
                        
                        return (
                          <button
                            type="button"
                            key={priority.id}
                            disabled={isDisabled}
                            onClick={() => handlePriorityToggle(priority.id)}
                            className={`
                              flex items-center justify-center p-3.5 rounded-xl border-2 transition-all duration-200 font-medium
                              ${isSelected 
                                ? 'border-primary bg-primary text-primary-foreground shadow-md' 
                                : isDisabled 
                                  ? 'border-border/50 bg-secondary/30 text-muted-foreground cursor-not-allowed opacity-50' 
                                  : 'border-border hover:border-primary/40 text-foreground bg-background'}
                            `}
                          >
                            {priority.label}
                          </button>
                        );
                      })}
                    </div>
                    {errors.priorities && <p className="text-sm text-destructive mt-1">{errors.priorities.message}</p>}
                  </div>

                  {error && (
                    <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                      <p className="text-sm text-destructive font-medium">
                        {(error as any)?.error || "Failed to find matches. Please try again."}
                      </p>
                    </div>
                  )}

                  <div className="pt-6">
                    <button
                      type="submit"
                      disabled={isPending}
                      className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-foreground text-background font-bold text-lg rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          Analyzing Preferences...
                        </>
                      ) : (
                        <>
                          Find My Match
                          <ChevronRight className="w-5 h-5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          ) : isPending ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-20 flex flex-col items-center justify-center"
            >
              <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-secondary"></div>
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                <Settings2 className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">Analyzing the market...</h2>
              <p className="text-muted-foreground text-center max-w-md">
                Our engine is scoring thousands of models against your specific lifestyle requirements.
              </p>
            </motion.div>
          ) : matchResults ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
                <div>
                  <h2 className="text-4xl font-display font-extrabold text-foreground mb-3">
                    Your Perfect Matches
                  </h2>
                  <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                    {matchResults.summary}
                  </p>
                </div>
                <button
                  onClick={() => setHasSubmitted(false)}
                  className="px-6 py-2.5 rounded-full border-2 border-border hover:border-primary text-foreground font-semibold transition-colors"
                >
                  Adjust Preferences
                </button>
              </div>

              {matchResults.matches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {matchResults.matches.map((match, i) => (
                    <CarMatchCard 
                      key={`${match.make}-${match.model}-${i}`} 
                      match={match} 
                      index={i} 
                      isTopMatch={i === 0} 
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-card rounded-2xl border border-border">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">No perfect matches found</h3>
                  <p className="text-muted-foreground mb-6">Try broadening your budget or adjusting your priorities.</p>
                  <button
                    onClick={() => setHasSubmitted(false)}
                    className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors"
                  >
                    Update Criteria
                  </button>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}
