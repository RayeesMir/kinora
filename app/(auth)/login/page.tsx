"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await signIn("email", { email, callbackUrl: "/dashboard" });
    setSent(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#7c6bf0] flex items-center justify-center text-xl">🎬</div>
            <span className="text-2xl font-bold text-white">Kinora</span>
          </div>
          <p className="text-gray-400">AI Video Production Studio</p>
        </div>

        <Card className="bg-[#12121e] border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Sign in</CardTitle>
            <CardDescription>Create and manage your AI video projects</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Google */}
            <Button
              className="w-full bg-white text-black hover:bg-gray-100"
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#12121e] px-2 text-gray-500">or</span>
              </div>
            </div>

            {/* Email */}
            {sent ? (
              <div className="text-center py-4">
                <div className="text-2xl mb-2">📧</div>
                <p className="text-white font-medium">Check your email</p>
                <p className="text-gray-400 text-sm mt-1">We sent a magic link to {email}</p>
              </div>
            ) : (
              <form onSubmit={handleEmailSignIn} className="space-y-3">
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-[#1a1a2e] border-gray-700 text-white"
                />
                <Button type="submit" className="w-full bg-[#7c6bf0] hover:bg-[#6a5be0]" disabled={loading}>
                  {loading ? "Sending..." : "Continue with Email"}
                </Button>
              </form>
            )}

            {/* Dev bypass */}
            {process.env.NODE_ENV !== "production" && (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-800" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#12121e] px-2 text-gray-600">dev only</span>
                  </div>
                </div>
                <a href="/api/auth/dev-login">
                  <Button className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700">
                    🛠️ Skip Auth (Local Dev)
                  </Button>
                </a>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
