"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/client";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const supabase = createClient();

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail) {
            setError("⚠ Podaj adres e-mail");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError("⚠ Podaj poprawny adres e-mail");
            return;
        }

        setLoading(true);

        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
            normalizedEmail,
            {
                redirectTo: `${window.location.origin}/reset-password`,
            }
        );

        if (resetError) {
            if (resetError.status === 429 || resetError.code === "over_email_send_rate_limit") {
                setError("⚠ Zbyt wiele prób. Odczekaj chwilę i spróbuj ponownie.");
            } else {
                setError("⚠ Nie udało się wysłać linku. Spróbuj ponownie.");
            }
        } else {
            setSuccess(
                "✓ Jeśli konto istnieje, otrzymasz e-mail z linkiem do zmiany hasła."
            );
        }

        setLoading(false);
    };

    return (
        <div className="flex min-h-screen pb-6 flex-col items-center justify-center bg-background px-6">
            <div className="flex w-full max-w-sm flex-col gap-7">
                <div className="flex flex-col items-center gap-2">
                    <div className="glitch font-russo text-[38px] tracking-[0.06em] text-neon-pink [text-shadow:0_0_16px_#ff2d78,0_0_48px_#ff2d7860]">
                        MOONIGHT
                    </div>
                    <div className="vhs-badge text-text-light">
                        <span className="blink text-text-light uppercase">●</span>{" "}
                        Odzyskiwanie dostępu
                    </div>
                </div>

                <div
                    className={`flex flex-col gap-4 rounded-sm p-6 transition-all duration-200 ${
                        error
                            ? "border-2 border-neon-pink shadow-[0_0_24px_#ff2d7840]"
                            : "border border-border dark:border-[#1e1e38]"
                    } bg-card-bg dark:bg-[#0e0e1a]`}
                >
                    <div
                        className={`vhs-badge mb-1 text-center ${
                            error
                                ? "text-neon-pink"
                                : "text-neon-blue dark:text-cyan-300"
                        }`}
                    >
                        {error ? error : "▶ Reset hasła"}
                    </div>

                    <form onSubmit={handleReset} className="flex flex-col gap-4">
                        <div>
                            <div className="vhs-badge mb-2 uppercase text-text-light">
                                Adres e-mail
                            </div>
                            <input
                                type="email"
                                placeholder="Twój adres e-mail"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-sm border border-border dark:border-[#1e1e38] bg-input-bg dark:bg-[#080810] px-3 py-3 font-['Barlow'] text-[14px] text-foreground dark:text-[#e8e0ff] outline-none caret-neon-pink transition-all placeholder:text-text-light focus:border-[#ff2d7880]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="vhs-badge uppercase mt-1 w-full cursor-pointer rounded-sm border-2 border-neon-pink bg-[#ff2d7818] py-4 font-['Russo_One'] text-[15px] tracking-[0.08em] text-neon-pink shadow-[0_0_20px_#ff2d7840] transition-all hover:bg-[#ff2d7825] hover:shadow-[0_0_25px_#ff2d7860] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            ▶ {loading ? "Wysyłanie..." : "Wyślij link"}
                        </button>
                    </form>

                    {success && (
                        <p className="vhs-badge text-center text-neon-blue dark:text-cyan-300 leading-relaxed">
                            {success}
                        </p>
                    )}

                    <Link
                        href="/"
                        className="vhs-badge text-center text-text-light hover:text-neon-pink transition-colors mt-1"
                    >
                        ← Powrót do logowania
                    </Link>
                </div>

                <div className="vhs-badge uppercase text-center text-text-light">
                    Stworzone przez Senthariona · v2.6
                </div>
            </div>
        </div>
    );
}
