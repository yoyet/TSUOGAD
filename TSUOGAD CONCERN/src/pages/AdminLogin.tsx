import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn } from "lucide-react";
import ogadLogo from "@/assets/ogad-logo.jpg";
import { useToast } from "@/hooks/use-toast";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      // Check admin role
      const { data: roles, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (roleError || !roles) {
        await supabase.auth.signOut();
        throw new Error("Access denied. Admin only.");
      }

      navigate("/admin");
    } catch (e: any) {
      toast({
        title: "Login Failed",
        description: e.message || "Invalid credentials.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle first-time signup for admin
  const handleSignup = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      toast({
        title: "Account Created",
        description: "Now log in with your credentials.",
      });
    } catch (e: any) {
      toast({
        title: "Signup Failed",
        description: e.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="gradient-primary px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <img src={ogadLogo} alt="OGAD Logo" className="h-10 w-10 rounded-full object-cover" />
          <div>
            <h1 className="text-lg font-display font-bold text-primary-foreground">TSU – OGAD Admin</h1>
            <p className="text-sm text-primary-foreground/70 font-body">Dashboard Login</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-sm w-full animate-fade-in">
          <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
            <div className="gradient-primary p-6 text-center">
              <LogIn className="h-10 w-10 text-secondary mx-auto mb-2" />
              <h2 className="text-xl font-display font-bold text-primary-foreground">Admin Login</h2>
            </div>
            <form onSubmit={handleLogin} className="p-6 space-y-4">
              <div>
                <Label htmlFor="email" className="font-body">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@email.com" className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="password" className="font-body">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="mt-1" required />
              </div>
              <Button type="submit" disabled={loading} className="w-full gradient-primary text-primary-foreground font-semibold h-11">
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLogin;
