import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LogOut, Trash2, Mail, Phone, Calendar, AlertTriangle } from "lucide-react";
import ogadLogo from "@/assets/ogad-logo.jpg";
import { useToast } from "@/hooks/use-toast";

interface Submission {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  issues: string[];
  other_concerns: string | null;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchSubmissions();

    const channel = supabase
      .channel("submissions-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "submissions" }, () => {
        fetchSubmissions();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/admin/login");
      return;
    }
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roles) {
      await supabase.auth.signOut();
      navigate("/admin/login");
    }
  };

  const fetchSubmissions = async () => {
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setSubmissions(data);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("submissions").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Entry removed." });
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="gradient-primary px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={ogadLogo} alt="OGAD Logo" className="h-10 w-10 rounded-full object-cover" />
            <div>
              <h1 className="text-lg font-display font-bold text-primary-foreground">OGAD Admin Dashboard</h1>
              <p className="text-sm text-primary-foreground/70 font-body">{submissions.length} total submissions</p>
            </div>
          </div>
          <Button onClick={handleLogout} variant="outline" size="sm" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 bg-primary-foreground/10">
            <LogOut className="h-4 w-4 mr-1" /> Logout
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="text-center py-20 text-muted-foreground font-body">Loading submissions...</div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-20">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground font-body">No submissions yet.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {submissions.map((s, i) => (
                <div key={s.id} className="bg-card rounded-lg border border-border shadow-sm animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-display font-bold text-lg text-foreground">{s.full_name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-body gradient-primary text-primary-foreground">{s.role}</span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground font-body">
                          <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{s.email}</span>
                          <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{s.phone}</span>
                          <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{new Date(s.created_at).toLocaleString()}</span>
                        </div>
                        {s.issues.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {s.issues.map((issue) => (
                              <span key={issue} className="px-2 py-1 bg-destructive/10 text-destructive text-xs rounded-md font-body font-medium">{issue}</span>
                            ))}
                          </div>
                        )}
                        {s.other_concerns && (
                          <div className="bg-muted rounded-lg p-3 mt-2">
                            <p className="text-xs font-semibold text-muted-foreground mb-1 font-body">Other Concerns:</p>
                            <p className="text-sm text-foreground font-body max-h-24 overflow-y-auto">{s.other_concerns}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(s.id)}
                          className="text-destructive border-destructive/30 hover:bg-destructive/10 text-xs"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
