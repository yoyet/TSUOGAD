import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Send, ArrowLeft, ChevronDown, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import ogadLogo from "@/assets/ogad-logo.jpg";
import { useToast } from "@/hooks/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const ISSUE_CATEGORIES: { category: string; issues: string[] }[] = [
  {
    category: "A. Violence & Abuse",
    issues: [
      "Gender-Based Violence",
      "Sexual Assault (pisikal na panghihipo o pagpilit sa sekswal na gawain)",
      "Domestic Violence",
      "Intimate Partner Violence (karahasan ng matalik na kapareha)",
      "Sexual Exploitation (seksuwal na pagsasamantala)",
      "Human Trafficking",
      "Forced Prostitution (sapilitang pagbebenta ng aliw)",
    ],
  },
  {
    category: "B. Harassment & Misconduct",
    issues: [
      "Sexual Harassment (Mga bastos na biro, Pagtitig ng sekswal)",
      "Bullying",
      "Stalking",
      "Catcalling (pagsitsit)",
      "Wolf-Whistling (paninipol)",
      "Unwanted Touching (sapilitang pag hawak)",
      "Inappropriate Jokes or Comments",
      "Grooming (mapagsamantalang tao)",
      "Online Harassment",
      "Deepfake Exploitation (Paggamit ng pekeng Video or AI para manlinlang)",
      "Cyberbullying",
      "Cyberstalking",
    ],
  },
  {
    category: "C. Unequal Access to Opportunities / Resources",
    issues: [
      "School Drop-out due to Pregnancy",
      "Comfort Room Access Discrimination",
    ],
  },
  {
    category: "D. LGBTQ+ Related Issues",
    issues: [
      "LGBTQ+ Discrimination",
      "Misgendering (maling pagtawag sa kasarian)",
    ],
  },
];

const ROLES = ["Student", "Teaching", "Non-Teaching"] as const;

const ReportForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "" as string,
    issues: [] as string[],
    otherConcerns: "",
    meetingDate: undefined as Date | undefined,
    meetingSessions: [] as string[],
  });

  const toggleIssue = (issue: string) => {
    setForm((prev) => ({
      ...prev,
      issues: prev.issues.includes(issue)
        ? prev.issues.filter((i) => i !== issue)
        : [...prev.issues, issue],
    }));
  };

  const isValid =
    form.fullName.trim() &&
    form.email.trim() &&
    form.phone.trim() &&
    form.role &&
    (form.issues.length > 0 || form.otherConcerns.trim());

  const handleSubmit = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      const submissionData = {
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        issues: form.issues,
        other_concerns: form.otherConcerns.trim() || null,
        meeting_schedule: form.meetingDate
          ? `${format(form.meetingDate, "MMMM d, yyyy")} - ${form.meetingSessions.join(", ") || "No session selected"}`
          : null,
      };
      const { error } = await supabase.from("submissions").insert(submissionData);
      if (error) throw error;

      supabase.functions.invoke("send-notification", { body: submissionData }).catch(() => {});

      navigate("/success");
    } catch (e: any) {
      toast({
        title: "Submission Failed",
        description: e.message || "Please try again later.",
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
            <h1 className="text-lg font-display font-bold text-primary-foreground">TSU – Office of Gender and Development</h1>
            <p className="text-sm text-primary-foreground/70 font-body">Tarlac State University</p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="max-w-2xl mx-auto animate-fade-in">
          <button onClick={() => navigate("/terms")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 font-body">
            <ArrowLeft className="h-4 w-4" /> Back to Terms
          </button>

          <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
            <div className="gradient-primary p-6">
              <h2 className="text-xl font-display font-bold text-primary-foreground">Report a Concern</h2>
              <p className="text-base text-primary-foreground/80 font-body mt-1">All information is kept strictly confidential.</p>
            </div>

            <div className="p-6 space-y-6">
              {/* Personal Info */}
              <section className="space-y-4">
                <h3 className="text-lg font-display font-semibold text-foreground border-b border-border pb-2">Personal Information</h3>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="fullName" className="font-body">Full Name <span className="text-destructive">*</span></Label>
                    <Input id="fullName" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Juan Dela Cruz" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="email" className="font-body">Email Address <span className="text-destructive">*</span></Label>
                    <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="font-body">Phone Number <span className="text-destructive">*</span></Label>
                    <Input id="phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09XX XXX XXXX" className="mt-1" />
                  </div>
                </div>
              </section>

              {/* Role */}
              <section className="space-y-3">
                <h3 className="text-lg font-display font-semibold text-foreground border-b border-border pb-2">Role <span className="text-destructive">*</span></h3>
                <div className="grid grid-cols-3 gap-3">
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      onClick={() => setForm({ ...form, role: r })}
                      className={`p-3 rounded-lg border text-sm font-medium font-body transition-all ${
                        form.role === r
                          ? "gradient-primary text-primary-foreground border-primary shadow-md"
                          : "bg-card text-foreground border-border hover:border-primary/50"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </section>

              {/* Issues */}
              <section className="space-y-3">
                <h3 className="text-lg font-display font-semibold text-foreground border-b border-border pb-2">Issues / Concerns</h3>
                <p className="text-sm text-muted-foreground font-body">Select all that apply:</p>
                {form.issues.length > 0 && (
                  <p className="text-xs text-primary font-body font-medium">{form.issues.length} issue(s) selected</p>
                )}
                <div className="space-y-2">
                  {ISSUE_CATEGORIES.map((cat) => {
                    const selectedCount = cat.issues.filter((i) => form.issues.includes(i)).length;
                    return (
                      <Collapsible key={cat.category}>
                        <CollapsibleTrigger className="flex items-center justify-between w-full p-3 rounded-lg border border-border bg-muted/50 hover:bg-muted transition-colors text-left">
                          <span className="text-sm font-display font-semibold text-foreground">
                            {cat.category}
                            {selectedCount > 0 && (
                              <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-body gradient-primary text-primary-foreground">{selectedCount}</span>
                            )}
                          </span>
                          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pt-1 space-y-1 pl-2">
                          {cat.issues.map((issue) => (
                            <label
                              key={issue}
                              className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-all ${
                                form.issues.includes(issue)
                                  ? "border-primary bg-primary/5"
                                  : "border-border bg-card hover:border-primary/30"
                              }`}
                            >
                              <Checkbox checked={form.issues.includes(issue)} onCheckedChange={() => toggleIssue(issue)} />
                              <span className="text-sm font-body text-foreground">{issue}</span>
                            </label>
                          ))}
                        </CollapsibleContent>
                      </Collapsible>
                    );
                  })}
                </div>
              </section>

              {/* Other Concerns */}
              <section className="space-y-3">
                <h3 className="text-lg font-display font-semibold text-foreground border-b border-border pb-2">Other Concerns</h3>
                <Textarea
                  value={form.otherConcerns}
                  onChange={(e) => setForm({ ...form, otherConcerns: e.target.value })}
                  placeholder="Please describe any other concerns here..."
                  className="min-h-[120px] resize-y font-body"
                />
                {form.issues.length === 0 && !form.otherConcerns.trim() && (
                  <p className="text-xs text-destructive font-body">Please select at least one issue or describe your concern above.</p>
                )}
              </section>

              {/* Schedule Meeting */}
              <section className="space-y-3">
                <h3 className="text-lg font-display font-semibold text-foreground border-b border-border pb-2">Schedule Meeting</h3>
                <p className="text-sm text-muted-foreground font-body">Would you like to schedule a meeting?</p>
                <p className="text-sm font-body font-medium text-primary">Take Note: Office Hours are Tuesday - Friday</p>

                <div>
                  <Label className="font-body mb-1 block">Select Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal font-body",
                          !form.meetingDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {form.meetingDate ? format(form.meetingDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={form.meetingDate}
                        onSelect={(date) => setForm({ ...form, meetingDate: date })}
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  {[
                    { value: "Morning Session: 9:00 AM - 11:30 AM", label: "Morning Session", time: "9:00 AM - 11:30 AM" },
                    { value: "Afternoon Session: 1:00 PM - 5:00 PM", label: "Afternoon Session", time: "1:00 PM - 5:00 PM" },
                  ].map((session) => (
                    <label
                      key={session.value}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        form.meetingSessions.includes(session.value)
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:border-primary/30"
                      }`}
                    >
                      <Checkbox
                        checked={form.meetingSessions.includes(session.value)}
                        onCheckedChange={(checked) =>
                          setForm({
                            ...form,
                            meetingSessions: checked
                              ? [...form.meetingSessions, session.value]
                              : form.meetingSessions.filter((s) => s !== session.value),
                          })
                        }
                      />
                      <span className="text-sm font-body text-foreground">
                        {session.label} <span className="text-muted-foreground">[{session.time}]</span>
                      </span>
                    </label>
                  ))}
                </div>
              </section>

              <Button
                onClick={handleSubmit}
                disabled={!isValid || loading}
                className="w-full gradient-primary text-primary-foreground font-semibold h-12 text-base disabled:opacity-40"
              >
                {loading ? (
                  "Submitting..."
                ) : (
                  <span className="flex items-center gap-2"><Send className="h-4 w-4" /> Submit Report</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ReportForm;
