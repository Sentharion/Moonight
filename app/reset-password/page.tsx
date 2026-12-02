"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function ResetPasswordPage() {
    const router = useRouter();
    const supabase = createClient();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true);
    const [hasSession, setHasSession] = useState(false);

    useEffect(() => {
        let active = true;

        const verifySession = async () => {
            const searchParams = new URLSearchParams(window.location.search);
            const hashParams = new URLSearchParams(
                window.location.hash.startsWith("#")
                    ? window.location.hash.slice(1)
                    : window.location.hash
            );

            const urlError =
                searchParams.get("error_description") ||
                searchParams.get("error") ||
                hashParams.get("error_description") ||
                hashParams.get("error");

            if (urlError) {
                if (!active) return;
                setError("⚠ Link do resetowania hasła jest nieprawidłowy lub wygasł.");
                setHasSession(false);
                setCheckingSession(false);
                return;
            }

            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!active) return;

            if (session) {
                setHasSession(true);
                if (window.location.search.includes("code=")) {
                    window.history.replaceState({}, "", "/reset-password");
                }
            } else {
                setHasSession(false);
            }
            setCheckingSession(false);
        };

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (!active) return;

            if (
                (event === "PASSWORD_RECOVERY" ||
                    event === "SIGNED_IN" ||
                    event === "INITIAL_SESSION") &&
                session
            ) {
                setHasSession(true);
                setCheckingSession(false);
                if (window.location.search.includes("code=")) {
                    window.history.replaceState({}, "", "/reset-password");
                }
            } else if (event === "SIGNED_OUT") {
                setHasSession(false);
            }
        });

        verifySession();

        return () => {
            active = false;
            subscription.unsubscribe();
        };
    }, [supabase]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!password) {
            setError("⚠ Podaj nowe hasło");
            return;
        }

        if (password.length < 6) {
            setError("⚠ Hasło musi mieć co najmniej 6 znaków");
            return;
        }

        if (password !== confirmPassword) {
            setError("⚠ Hasła się nie zgadzają");
            return;
        }

        setLoading(true);

        const { error: updateError } = await supabase.auth.updateUser({
            password,
        });

        if (updateError) {
            if (
                updateError.message
                    .toLowerCase()
                    .includes("different from the old password")
            ) {
                setError("⚠ Nowe hasło musi różnić się od poprzedniego");
            } else {
                setError(`⚠ Nie udało się zmienić hasła: ${updateError.message}`);
            }
            setLoading(false);
            return;
        }

        setSuccess("✓ Hasło zostało zmienione! Przekierowywanie...");
        setLoading(false);

        setTimeout(() => {
            router.replace("/dashboard");
            router.refresh();
        }, 1200);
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
                        Ustaw nowe hasło
                    </div>
                </div>

                <div
                    className={`flex flex-col gap-4 rounded-sm p-6 transition-all duration-200 ${
                        error
                            ? "border-2 border-neon-pink shadow-[0_0_24px_#ff2d7840]"
                            : "border border-border dark:border-[#1e1e38]"
                    } bg-card-bg dark:bg-[#0e0e1a]`}
                >
                    {checkingSession ? (
                        <div className="vhs-badge text-center text-text-light py-4">
                            Weryfikacja linku...
                        </div>
                    ) : !hasSession ? (
                        <div className="flex flex-col gap-4 text-center">
                            <div className="vhs-badge text-neon-pink leading-relaxed">
                                {error ||
                                    "⚠ Link do resetowania hasła jest nieprawidłowy lub wygasł."}
                            </div>
                            <Link
                                href="/forgot-password"
                                className="vhs-badge uppercase mt-1 w-full cursor-pointer rounded-sm border-2 border-neon-pink bg-[#ff2d7818] py-4 text-center font-['Russo_One'] text-[14px] tracking-[0.08em] text-neon-pink shadow-[0_0_20px_#ff2d7840] transition-all hover:bg-[#ff2d7825]"
                            >
                                ▶ Wyślij nowy link
                            </Link>
                            <Link
                                href="/"
                                className="vhs-badge text-center text-text-light hover:text-neon-pink transition-colors"
                            >
                                ← Powrót do logowania
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div
                                className={`vhs-badge mb-1 text-center ${
                                    error
                                        ? "text-neon-pink"
                                        : "text-neon-blue dark:text-cyan-300"
                                }`}
                            >
                                {error ? error : "▶ Nowe hasło"}
                            </div>

                            <form
                                onSubmit={handleUpdate}
                                className="flex flex-col gap-4"
                            >
                                <div>
                                    <div className="vhs-badge mb-2 uppercase text-text-light">
                                        Nowe hasło
                                    </div>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        className="w-full rounded-sm border border-border dark:border-[#1e1e38] bg-input-bg dark:bg-[#080810] px-3 py-3 font-['Share_Tech_Mono'] text-[14px] text-foreground dark:text-[#e8e0ff] outline-none caret-neon-pink transition-all placeholder:text-text-light focus:border-[#ff2d7880]"
                                    />
                                </div>

                                <div>
                                    <div className="vhs-badge mb-2 uppercase text-text-light">
                                        Powtórz hasło
                                    </div>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        className="w-full rounded-sm border border-border dark:border-[#1e1e38] bg-input-bg dark:bg-[#080810] px-3 py-3 font-['Share_Tech_Mono'] text-[14px] text-foreground dark:text-[#e8e0ff] outline-none caret-neon-pink transition-all placeholder:text-text-light focus:border-[#ff2d7880]"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="vhs-badge uppercase mt-1 w-full cursor-pointer rounded-sm border-2 border-neon-pink bg-[#ff2d7818] py-4 font-['Russo_One'] text-[15px] tracking-[0.08em] text-neon-pink shadow-[0_0_20px_#ff2d7840] transition-all hover:bg-[#ff2d7825] hover:shadow-[0_0_25px_#ff2d7860] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    ▶ {loading ? "Zapisywanie..." : "Zmień hasło"}
                                </button>
                            </form>

                            {success && (
                                <p className="vhs-badge text-center text-neon-blue dark:text-cyan-300 leading-relaxed">
                                    {success}
                                </p>
                            )}
                        </>
                    )}
                </div>

                <div className="vhs-badge uppercase text-center text-text-light">
                    Stworzone przez Senthariona · v2.6
                </div>
            </div>
        </div>
    );
}
