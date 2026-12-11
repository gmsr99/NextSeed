import { createContext, useContext, useEffect, useRef, useState } from "react";
import { clearOrigin, readOrigin } from "@/lib/origin";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { track } from "@/lib/analytics";
import type { Family } from "@/lib/types";
import { clearPlanDrafts } from "@/lib/planDraft";
import { authErrorMessage } from "@/lib/authErrors";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  family: Family | null;
  /** Data de registo do adulto: `families.created_at` (dono) ou `family_members.joined_at` (convidado). */
  registeredAt: string | null;
  /** True se o utilizador é o dono da família (não um adulto convidado). */
  isOwner: boolean;
  /** True se a família não carregou por erro (rede, servidor), ao contrário de "não tem família". */
  familyError: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, familyName: string, consentedAt: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateFamilyName: (name: string) => Promise<{ error: string | null }>;
  updateOnboarding: (patch: { onboarding_step?: number; onboarding_completed_at?: string | null }) => Promise<{ error: string | null }>;
  deleteAccount: () => Promise<{ error: string | null }>;
  reloadFamily: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  // O Supabase volta a emitir eventos de sessão sempre que a app regressa ao
  // primeiro plano. Se a família não mudou, mantém-se o mesmo objeto, para os
  // ecrãs não recarregarem (o Plano Semanal perdia o plano por guardar).
  const keepFamily = (next: Family | null) =>
    setFamily((prev) => (prev && next && JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  const [registeredAt, setRegisteredAt] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  // A sessão vem do armazenamento local (rápido); a família vem do servidor.
  // "loading" só termina quando as duas estão resolvidas para o utilizador
  // atual: antes, o ecrã "Sem acesso à família" aparecia nesse intervalo.
  const [authReady, setAuthReady] = useState(false);
  const [familyFor, setFamilyFor] = useState<string | null>(null);
  const [familyError, setFamilyError] = useState(false);
  const loadSeq = useRef(0);
  const familyRef = useRef<Family | null>(null);
  familyRef.current = family;

  const fetchFamilyOnce = async (userId: string) => {
    // Verifica se é o dono da família
    const { data: owned, error: ownedError } = await supabase
      .from("families")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (ownedError) throw ownedError;
    if (owned) return { family: owned as Family, registeredAt: (owned as Family).created_at ?? null, isOwner: true };

    // Verifica se é membro convidado
    const { data: membership, error: memberError } = await supabase
      .from("family_members")
      .select("joined_at, families(*)")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();
    if (memberError) throw memberError;
    return {
      family: (membership?.families as unknown as Family) ?? null,
      registeredAt: membership?.joined_at ?? null,
      isOwner: false,
    };
  };

  const loadFamily = async (userId: string) => {
    const seq = ++loadSeq.current;
    // Falhas de rede ou do servidor não querem dizer "sem família": tentar
    // de novo algumas vezes antes de desistir.
    const delays = [0, 600, 1500, 3000];
    let lastError: unknown = null;
    for (const delay of delays) {
      if (delay) await new Promise((r) => setTimeout(r, delay));
      if (seq !== loadSeq.current) return;
      try {
        const result = await fetchFamilyOnce(userId);
        if (seq !== loadSeq.current) return;
        keepFamily(result.family);
        setRegisteredAt(result.registeredAt);
        setIsOwner(result.isOwner);
        setFamilyError(false);
        setFamilyFor(userId);
        return;
      } catch (error) {
        lastError = error;
      }
    }
    if (seq !== loadSeq.current) return;
    console.error("[NexSeed] Falha ao carregar a família", lastError);
    // Se já havia família carregada (ex.: regresso ao primeiro plano), mantém-na.
    if (!familyRef.current) setFamilyError(true);
    setFamilyFor(userId);
  };

  useEffect(() => {
    const apply = (session: Session | null) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadFamily(session.user.id);
      } else {
        loadSeq.current++;
        setFamily(null);
        setRegisteredAt(null);
        setIsOwner(false);
        setFamilyError(false);
        setFamilyFor(null);
      }
      setAuthReady(true);
    };

    supabase.auth.getSession().then(({ data: { session } }) => apply(session));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Chamar o Supabase dentro deste callback pode bloquear o cliente
      // (recomendação da própria Supabase): adia-se para fora dele.
      setTimeout(() => apply(session), 0);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loading = !authReady || (!!session?.user && familyFor !== session.user.id);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: authErrorMessage(error) };
  };

  const signUp = async (email: string, password: string, familyName: string, consentedAt: string) => {
    const origem = readOrigin();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      // family_name vai nos metadados: a família é criada no servidor por um
      // trigger (migração 019), não pelo cliente — funciona mesmo quando a
      // confirmação de email está ligada e signUp() não devolve sessão.
      // I-57: o código de origem, se houver; a BD só o grava se for válido
      options: { data: { consented_at: consentedAt, terms_version: "1.0", family_name: familyName, ...(origem ? { origem } : {}) } },
    });
    if (error) return { error: authErrorMessage(error) };
    if (data.user) {
      clearOrigin();
      track("signup", {});
      // O email de boas-vindas sai no arranque, depois de escolherem o que
      // usam (I-45), para falar da NexSeed, da Financinhas ou das duas
    }
    return { error: null };
  };

  const signOut = async () => {
    clearPlanDrafts();
    // I-45: na próxima entrada, a app volta a abrir no último espaço usado
    try { sessionStorage.removeItem("nexseed:espaco-entrada"); } catch { /* sem armazenamento */ }
    await supabase.auth.signOut();
  };

  const updateFamilyName = async (name: string) => {
    if (!family) return { error: "Sem família ativa" };
    const { data, error } = await supabase
      .from("families")
      .update({ name })
      .eq("id", family.id)
      .select()
      .single();
    if (error) return { error: error.message };
    setFamily(data as Family);
    return { error: null };
  };

  const updateOnboarding = async (patch: { onboarding_step?: number; onboarding_completed_at?: string | null }) => {
    if (!family) return { error: "Sem família ativa" };
    const { data, error } = await supabase
      .from("families")
      .update(patch)
      .eq("id", family.id)
      .select()
      .single();
    if (error) return { error: error.message };
    setFamily(data as Family);
    return { error: null };
  };

  const reloadFamily = async () => {
    const { data: { user: u } } = await supabase.auth.getUser();
    if (u) await loadFamily(u.id);
  };

  const deleteAccount = async () => {
    if (!family) return { error: "Sem família ativa" };
    // Eliminação RGPD-completa no servidor: Storage + utilizadores auth +
    // dados da BD em cascata (ver edge function delete-family-account).
    const { data, error } = await supabase.functions.invoke("delete-family-account");
    if (error || data?.error) {
      // Em erro (não 2xx), a mensagem da função vem no corpo da resposta
      const body = await (error as { context?: Response } | null)?.context?.json?.().catch(() => null);
      return { error: data?.error ?? body?.error ?? "A conta não foi eliminada. Tenta outra vez ou escreve-nos para geral@nexseed.pt." };
    }
    // O utilizador já não existe no servidor — limpar apenas a sessão local
    await supabase.auth.signOut({ scope: "local" }).catch(() => {});
    return { error: null };
  };

  return (
    <AuthContext.Provider value={{ session, user, family, registeredAt, isOwner, familyError, loading, signIn, signUp, signOut, updateFamilyName, updateOnboarding, deleteAccount, reloadFamily }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
