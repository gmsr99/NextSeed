import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { track } from "@/lib/analytics";
import { signPhotoUrls } from "@/lib/photoStorage";
import { compressImage } from "@/lib/imageCompression";
import type { Activity } from "@/lib/types";
import { activityRowsForChildren, type ActivityForm, type ActivityRowInput, type ChildSaveResult } from "@/lib/activityMulti";

export type { Activity };

// ─── Constantes de validação de ficheiros ────────────────────────────────────
// Estas regras são reforçadas TAMBÉM pela Supabase storage policy (migration
// 002_storage_security.sql) — nunca depender só do cliente.
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB — verificado DEPOIS da compressão

function validatePhotoType(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
    return `"${file.name}" não é uma imagem suportada (JPEG, PNG, WebP, GIF, HEIC).`;
  }
  return null;
}

function validatePhotoSize(file: File): string | null {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" excede o limite de 10 MB (${(file.size / 1024 / 1024).toFixed(1)} MB).`;
  }
  return null;
}

export interface CreateActivityInput {
  child_id: string;
  title: string;
  description?: string;
  discipline?: string;
  /** R-04: outras áreas (migração 039) */
  extra_disciplines?: string[];
  activity_date: string;
  photoFiles?: File[];
}

/** R-18: a mesma atividade para várias crianças */
export interface CreateActivitiesInput extends ActivityForm {
  childIds: string[];
  photoFiles?: File[];
}

export function useActivities() {
  const { family } = useAuth();
  const qc = useQueryClient();

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ["activities", family?.id],
    enabled: !!family,
    queryFn: async () => {
      const { data } = await supabase
        .from("activities")
        .select("*")
        .eq("family_id", family!.id)
        .order("activity_date", { ascending: false })
        .order("created_at", { ascending: false });
      // Bucket privado: trocar os paths guardados por signed URLs (TTL 1h)
      return Promise.all(
        ((data ?? []) as Activity[]).map(async (a) => ({
          ...a,
          photos: await signPhotoUrls(a.photos ?? []),
        })),
      );
    },
  });

  // Comprime e valida as fotos uma vez (R-18: servem para todas as crianças).
  const preparePhotos = async (originals: File[] | undefined): Promise<File[]> => {
    const out: File[] = [];
    for (const original of originals ?? []) {
      // Validação antes do upload — camada extra além da storage policy.
      // O tipo verifica-se no original; o tamanho, depois de comprimir
      // (uma foto de telemóvel de 12 MB fica em ~300 KB e passa).
      const typeErr = validatePhotoType(original);
      if (typeErr) throw new Error(typeErr);
      const file = await compressImage(original);
      const sizeErr = validatePhotoSize(file);
      if (sizeErr) throw new Error(sizeErr);
      out.push(file);
    }
    return out;
  };

  // Guarda um registo para uma criança, com a sua própria cópia das fotos.
  const saveOne = async (input: ActivityRowInput, files: File[]): Promise<{ extrasSaved: boolean }> => {
    if (!family) throw new Error("Sem família");
    const activityId = crypto.randomUUID();
    // Bucket privado: guarda-se o PATH na BD; as signed URLs geram-se na leitura
    const photoPaths: string[] = [];
    for (const file of files) {
      // O path começa sempre com o family_id — a RLS policy verifica isto.
      // Cada registo tem os seus ficheiros (R-18): apagar um não mexe noutro.
      const path = `${family.id}/${activityId}/${crypto.randomUUID()}-${file.name}`;
      const { error: uploadErr } = await supabase.storage
        .from("activity-photos")
        .upload(path, file, { upsert: false });
      if (uploadErr) throw new Error(`Erro ao carregar "${file.name}": ${uploadErr.message}`);
      photoPaths.push(path);
    }

    const row = {
      id: activityId,
      family_id: family.id,
      child_id: input.child_id,
      title: input.title,
      description: input.description || null,
      discipline: input.discipline || null,
      activity_date: input.activity_date,
      photos: photoPaths,
    };
    const extras = (input.extra_disciplines ?? []).filter((d) => d && d !== input.discipline);
    let extrasSaved = true;
    let { error } = await supabase.from("activities").insert(extras.length ? { ...row, extra_disciplines: extras } : row);
    // Antes da migração 039 não há extra_disciplines: guarda-se só a área principal
    if (error && extras.length && /extra_disciplines/.test(error.message ?? "")) {
      extrasSaved = false;
      ({ error } = await supabase.from("activities").insert(row));
    }
    if (error) {
      // Não deixar fotos órfãs no bucket quando o registo falha
      if (photoPaths.length) await supabase.storage.from("activity-photos").remove(photoPaths);
      throw error;
    }
    track("activity_logged", { type: input.discipline ?? null });
    return { extrasSaved };
  };

  const createActivity = useMutation({
    mutationFn: async (input: CreateActivityInput) => {
      if (!family) throw new Error("Sem família");
      const files = await preparePhotos(input.photoFiles);
      return saveOne(input, files);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activities", family?.id] });
    },
  });

  /** R-18: a mesma atividade para várias crianças. Nunca falha em silêncio: devolve o resultado de cada uma. */
  const createActivities = useMutation({
    mutationFn: async ({ childIds, photoFiles, ...form }: CreateActivitiesInput): Promise<ChildSaveResult[]> => {
      if (!family) throw new Error("Sem família");
      const files = await preparePhotos(photoFiles);
      const results: ChildSaveResult[] = [];
      for (const row of activityRowsForChildren(form, childIds)) {
        try {
          const r = await saveOne(row, files);
          results.push({ childId: row.child_id, ok: true, extrasSaved: r.extrasSaved });
        } catch (e) {
          results.push({ childId: row.child_id, ok: false, error: e instanceof Error ? e.message : String(e) });
        }
      }
      return results;
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["activities", family?.id] });
    },
  });

  const deleteActivity = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("activities").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activities", family?.id] });
    },
  });

  return { activities, isLoading, createActivity, createActivities, deleteActivity };
}
