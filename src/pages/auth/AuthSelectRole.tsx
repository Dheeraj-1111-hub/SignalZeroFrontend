// src/pages/auth/AuthSelectRole.tsx
import { Shield, User, Headphones } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export default function AuthSelectRole() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-primary/5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-6">

        {/* Citizen */}
        <Card
          onClick={() => navigate("/login/citizen")}
          className="p-8 cursor-pointer hover:shadow-xl transition border-primary/30"
        >
          <User className="h-10 w-10 text-primary mb-4" />
          <h2 className="text-lg font-semibold">Citizen</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Report incidents and help keep your city safe.
          </p>
        </Card>

        {/* Operator */}
        <Card
          onClick={() => navigate("/login/authority")}
          className="p-8 cursor-pointer hover:shadow-xl transition"
        >
          <Headphones className="h-10 w-10 text-high mb-4" />
          <h2 className="text-lg font-semibold">Operator</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Verify incidents and dispatch responders.
          </p>
        </Card>

        {/* Admin */}
        <Card
          onClick={() => navigate("/login/authority")}
          className="p-8 cursor-pointer hover:shadow-xl transition"
        >
          <Shield className="h-10 w-10 text-critical mb-4" />
          <h2 className="text-lg font-semibold">Administrator</h2>
          <p className="text-sm text-muted-foreground mt-2">
            System analytics, policy & oversight.
          </p>
        </Card>

      </div>
    </div>
  );
}
