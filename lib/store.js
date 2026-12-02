import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
import { initialServices } from "./salon";
const diaryKey = "studio/diary-v1.json";
export class StudioError extends Error {
  constructor(text, status = 400) {
    super(text);
    this.status = status;
  }
}
export function requireThat(condition, text, status) {
  if (!condition) throw new StudioError(text, status);
}
export const ready = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
export const freshDiary = () => ({
  services: structuredClone(initialServices),
  slots: [],
  bookings: [],
  vouchers: [],
  reviews: [],
  gallery: [],
  notes: {},
  banner: "",
});
export async function read(key, fallback) {
  if (!ready())
    throw new StudioError(
      "The online diary is being connected. Please message Claire for now.",
      503,
    );
  const file = await get(key, { access: "private", useCache: false });
  if (!file) return { data: fallback, etag: null };
  return { data: await new Response(file.stream).json(), etag: file.blob.etag };
}
export async function modify(key, fallback, change) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const { data, etag } = await read(key, structuredClone(fallback));
    const result = await change(data);
    try {
      await put(key, JSON.stringify(data), {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/json",
        ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
      });
      return result;
    } catch (e) {
      if (!(
        e instanceof BlobPreconditionFailedError ||
        /already exists|precondition/i.test(e.message)
      ))
        throw e;
    }
  }
  throw new StudioError(
    "The diary just changed. Please choose your time again.",
    409,
  );
}
export const getDiary = () => read(diaryKey, freshDiary()).then((x) => x.data);
export const editDiary = (fn) => modify(diaryKey, freshDiary(), fn);
