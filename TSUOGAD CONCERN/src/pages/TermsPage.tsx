import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import ogadLogo from "@/assets/ogad-logo.jpg";

const TermsPage = () => {
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();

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

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full animate-fade-in">
          <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
            <div className="gradient-primary p-6 flex items-center gap-3">
              <FileText className="h-6 w-6 text-secondary" />
              <h2 className="text-xl font-display font-bold text-primary-foreground">Terms and Conditions</h2>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="bg-muted rounded-lg p-5 border border-border">
                <p className="text-foreground leading-relaxed font-body text-sm">
                  By submitting this form, I voluntarily provide my personal information and select the issues I have experienced. 
                  I understand that all information will be treated with <strong>strict confidentiality</strong>, accessed only by 
                  authorized personnel, and used solely for proper assessment, documentation, and appropriate support or action. 
                  I confirm that the information provided is true and accurate to the best of my knowledge.
                </p>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
                <Checkbox
                  id="agree"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(checked === true)}
                  className="mt-0.5"
                />
                <label htmlFor="agree" className="text-sm font-medium text-foreground cursor-pointer leading-relaxed font-body">
                  I have read and agree to the Terms and Conditions stated above.
                </label>
              </div>

              <Button
                onClick={() => navigate("/report")}
                disabled={!agreed}
                className="w-full gradient-primary text-primary-foreground font-semibold h-12 text-base disabled:opacity-40"
              >
                Proceed to Report Form
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TermsPage;
