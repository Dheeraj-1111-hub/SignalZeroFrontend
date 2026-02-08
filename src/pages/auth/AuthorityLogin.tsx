// src/pages/auth/AuthorityLogin.tsx
import { ShieldAlert, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function AuthorityLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await login(email, password);
    navigate("/verification");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border border-border shadow-2xl">
        <CardContent className="p-8 space-y-6">
          {/* ---------------- HEADER ---------------- */}
          <div className="text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-critical/10">
              <ShieldAlert className="h-6 w-6 text-critical" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight">
              Restricted Access
            </h1>

            <p className="text-sm text-muted-foreground">
              Operator and administrator authentication only.
            </p>
          </div>

          {/* ---------------- FORM ---------------- */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Official email address"
                className="pl-9 h-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                placeholder="Password"
                className="pl-9 h-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* CTA */}
            <Button
              type="submit"
              className="w-full h-11 bg-critical text-white hover:bg-critical/90"
            >
              Secure sign in
            </Button>
          </form>

          {/* ---------------- FOOTER ---------------- */}
          <p className="text-xs text-center text-muted-foreground leading-relaxed">
            Access is granted only to authorized personnel.
            <br />
            Accounts are provisioned internally for security reasons.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
