import { Mail, Lock, UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function RegisterCitizen() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await register(email, password);
    navigate("/login/citizen");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 space-y-6">
          <UserPlus className="h-8 w-8 text-primary" />
          <h1 className="text-xl font-semibold">Citizen Registration</h1>

          <form onSubmit={submit} className="space-y-4">
            <Input
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
            <Button className="w-full">Create account</Button>
          </form>

          <p className="text-xs text-muted-foreground">
            Authority accounts are created internally.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
