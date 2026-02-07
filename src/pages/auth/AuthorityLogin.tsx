// src/pages/auth/AuthorityLogin.tsx
import { ShieldAlert, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-red-500/5">
      <Card className="p-8 w-full max-w-md border-critical">
        <div className="text-center mb-6">
          <ShieldAlert className="mx-auto h-8 w-8 text-critical" />
          <h1 className="text-xl font-semibold mt-2">
            Authorized Access Only
          </h1>
          <p className="text-xs text-muted-foreground">
            Operator & Admin login
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input placeholder="Official Email" value={email} onChange={e => setEmail(e.target.value)} />
          <Input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <Button className="w-full bg-critical hover:bg-critical/90">
            Secure Login
          </Button>
        </form>

        <p className="text-[11px] text-center mt-4 text-muted-foreground">
          Accounts are provisioned internally.
        </p>
      </Card>
    </div>
  );
}
