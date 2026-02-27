import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FileText, Send, Lock, Shield } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import ogadLogo from "@/assets/ogad-logo.jpg";

const Index = () => {
  const qrUrl = `${window.location.origin}/terms`;
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="gradient-primary px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={ogadLogo} alt="OGAD Logo" className="h-10 w-10 rounded-full object-cover" />
            <div>
              <h1 className="text-lg font-display font-bold text-primary-foreground">TSU – Office of Gender and Development</h1>
              <p className="text-sm text-primary-foreground/70 font-body">Tarlac State University</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="max-w-lg w-full text-center space-y-8 animate-fade-in">
          {/* QR Code Section */}
          <div className="bg-card rounded-xl shadow-lg border border-border p-8 space-y-4">
            <div className="mx-auto w-48 h-48 bg-card rounded-lg flex items-center justify-center p-3">
              <QRCodeSVG value={qrUrl} size={168} fgColor="#000000" bgColor="transparent" />
            </div>
            <p className="text-sm text-muted-foreground font-body">Scan the QR code above or tap the button below to file a concern.</p>
          </div>

          <Button
            onClick={() => navigate("/terms")}
            className="w-full gradient-primary text-primary-foreground font-semibold h-14 text-lg shadow-lg"
          >
            <FileText className="h-5 w-5 mr-2" /> File a Concern
          </Button>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="text-center space-y-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Lock className="h-5 w-5 text-primary" />
              </div>
              <p className="text-xs font-body text-muted-foreground">Confidential</p>
            </div>
            <div className="text-center space-y-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <p className="text-xs font-body text-muted-foreground">Secure</p>
            </div>
            <div className="text-center space-y-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Send className="h-5 w-5 text-primary" />
              </div>
              <p className="text-xs font-body text-muted-foreground">Easy Access</p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground font-body pt-4">
            <button onClick={() => navigate("/admin/login")} className="underline hover:text-foreground">Admin Access</button>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Index;
