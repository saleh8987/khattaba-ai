import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import Landing from "@/pages/landing";
import Interview from "@/pages/Interview";
import InteractiveInterview from "@/pages/InteractiveInterview";
import ProfileSetup from "@/pages/ProfileSetup";
import Dashboard from "@/pages/dashboard";
import MatchDetail from "@/pages/match-detail";
import Profile from "@/pages/profile";
import AIChat from "@/pages/ai-chat";
import TestN8N from "@/pages/test-n8n";
import QuickProfileFill from "@/pages/quick-profile-fill";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/interview" component={Interview} />
      <Route path="/interactive-interview" component={InteractiveInterview} />
      <Route path="/profile-setup" component={ProfileSetup} />
      <Route path="/profile" component={Profile} />
      <Route path="/ai-chat" component={AIChat} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/match/:id" component={MatchDetail} />
      <Route path="/test-n8n" component={TestN8N} />
      <Route path="/quick-fill" component={QuickProfileFill} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
