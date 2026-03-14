import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { http } from "@/lib/http";
import {
  CachedSignature,
  MediaType,
  SignatureResult,
  UploadResult,
} from "@/types/upload";

const SIG_BUFFER_MS = 30_000;

const sigCache = new Map<string, CachedSignature>();

async function getSignature(folder = "learn-toeic"): Promise<SignatureResult> {
  const cached = sigCache.get(folder);
  if (cached && cached.sig.expiresAt - SIG_BUFFER_MS > Date.now()) {
    return cached.sig;
  }
  const sig = await http.get<SignatureResult>(
    `/upload/signature?folder=${folder}`,
  );
  sigCache.set(folder, { sig });
  return sig;
}

export async function signedUpload(
  file: File,
  mediaType: MediaType,
  folder: string,
  onProgress?: (percent: number) => void,
): Promise<UploadResult> {
  const sig = await getSignature(folder);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("signature", sig.signature);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("api_key", sig.apiKey);
  formData.append("folder", sig.folder);

  let cloudRes: Record<string, unknown>;
  try {
    const { data } = await axios.post(
      `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`,
      formData,
      {
        onUploadProgress(e) {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
      },
    );
    cloudRes = data;
  } catch (err) {
    const detail = axios.isAxiosError(err)
      ? (err.response?.data?.error?.message ?? err.message)
      : String(err);
    throw new Error(`Upload to Cloudinary failed: ${detail}`);
  }

  try {
    await http.post("/upload/confirm", {
      url: cloudRes.secure_url,
      publicId: cloudRes.public_id,
      mediaType,
      originalName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`File uploaded but server confirmation failed: ${detail}`);
  }

  return {
    url: cloudRes.secure_url as string,
    publicId: cloudRes.public_id as string,
    resourceType: cloudRes.resource_type as string,
    format: cloudRes.format as string,
    bytes: cloudRes.bytes as number,
    width: cloudRes.width as number | undefined,
    height: cloudRes.height as number | undefined,
  };
}

export function useUploadImage(
  folder = "learn-toeic/images",
  onProgress?: (percent: number) => void,
) {
  return useMutation({
    mutationFn: (file: File) => signedUpload(file, "IMAGE", folder, onProgress),
  });
}

export function useUploadAudio(
  folder = "learn-toeic/audios",
  onProgress?: (percent: number) => void,
) {
  return useMutation({
    mutationFn: (file: File) => signedUpload(file, "AUDIO", folder, onProgress),
  });
}
