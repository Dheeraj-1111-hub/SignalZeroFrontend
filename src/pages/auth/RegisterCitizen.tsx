// src/pages/auth/RegisterCitizen.tsx
import {
  UserPlus,
  MapPin,
  Mail,
  Lock,
  Loader2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function RegisterCitizen() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [detecting, setDetecting] = useState(false);

  /* ================= AUTO-DETECT CITY ================= */
  useEffect(() => {
    if (!navigator.geolocation) return;

    setDetecting(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();

          const detectedCity =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.state;

          if (detectedCity) setCity(detectedCity);
        } catch {
          // silent fallback
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setDetecting(false); // permission denied
      }
    );
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    await register({
      email,
      password,
      city,
    });

    navigate("/login/citizen");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/10 px-4">
      <Card className="w-full max-w-md shadow-2xl border border-border/60 backdrop-blur">
        <CardContent className="p-8 space-y-6">
          {/* ---------------- HEADER ---------------- */}
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <UserPlus className="h-6 w-6 text-primary" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight">
              Create your account
            </h1>

            <p className="text-sm text-muted-foreground">
              Join SignalZero and help keep your city safe.
            </p>
          </div>

          {/* ---------------- FORM ---------------- */}
          <form onSubmit={submit} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Email address"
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

            {/* City */}
            <div className="relative">
              {detecting ? (
                <Loader2 className="absolute left-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              )}

              <Input
                placeholder={
                  detecting ? "Detecting your city…" : "Your city"
                }
                className="pl-9 h-11"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            {/* CTA */}
            <Button className="w-full h-11 text-base font-medium">
              Create account
            </Button>
          </form>

          {/* ---------------- LOGIN REDIRECT ---------------- */}
          <p className="text-sm text-center text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login/citizen"
              className="text-primary font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>

          {/* ---------------- FOOTER ---------------- */}
          <p className="text-xs text-center text-muted-foreground">
            Location is used only to personalize alerts and responses.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
