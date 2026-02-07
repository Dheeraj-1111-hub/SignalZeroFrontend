// src/pages/auth/CitizenLogin.tsx
import { Mail, Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function CitizenLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await login(email, password);
    navigate("/");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <User className="mx-auto h-8 w-8 text-primary" />
          <h1 className="text-xl font-semibold mt-2">Citizen Login</h1>
          <p className="text-sm text-muted-foreground">
            Report incidents quickly and safely.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <Input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <Button className="w-full">Sign In</Button>
        </form>

        <p className="text-xs text-center mt-4 text-muted-foreground">
          New here?{" "}
          <Link to="/register" className="text-primary font-medium">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
