import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
// Using Firebase auth for production
import { AuthProvider } from "@/hooks/useFirebaseAuth";
import { ProtectedRoute, PublicRoute } from "@/components/auth/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Contact from "./pages/Contact";
import TermsAndConditions from "./pages/TermsAndConditions";
import RefundCancellation from "./pages/RefundCancellation";
import NotFound from "./pages/NotFound";
import EmailVerificationPage from "./components/auth/EmailVerificationPage";
import MongoDBTestPage from "./components/test/MongoDBTestPage";
import HackathonsPage from "./pages/Hackathons.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            <Route 
              path="/signup" 
              element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              } 
            />
            <Route 
              path="/verify-email" 
              element={<EmailVerificationPage />} 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute requireEmailVerification={true}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/hackathons" 
              element={<HackathonsPage />} 
            />
            {/* Developer/Admin only routes */}
            <Route 
              path="/mongodb-test" 
              element={<MongoDBTestPage />} 
            />
            <Route path="/contact" element={<Contact />} />
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/refund-policy" element={<RefundCancellation />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
