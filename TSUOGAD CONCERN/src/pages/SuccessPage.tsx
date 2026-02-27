import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import ogadLogo from "@/assets/ogad-logo.jpg";

const SuccessPage = () => {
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
        <div className="max-w-md w-full text-center animate-fade-in">
          <div className="bg-card rounded-lg shadow-lg border border-border p-8 space-y-6">
            <div className="mx-auto w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-success" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">Submission Successful</h2>
            <p className="text-muted-foreground font-body text-sm leading-relaxed">
              Your concern has been received and will be reviewed by authorized personnel. 
              All information will be treated with strict confidentiality.
            </p>
            <p className="text-primary font-display font-semibold text-base italic">
              "You are not alone — we are here to help."
            </p>
            <Button
              onClick={() => navigate("/")}
              className="gradient-primary text-primary-foreground font-semibold"
            >
              Return to Home
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SuccessPage;
