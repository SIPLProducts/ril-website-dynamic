import { hasImageOptions, registerImageOptions } from "@/lib/image-display-admin";
import { useSiteSettings } from "@/lib/site-settings.functions";
import { imageDisplaySource } from "@/lib/image-display";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminDialog, FileDropzone, FormSection } from "@/components/admin/AdminDialog";
import { confirmDelete } from "@/components/admin/ConfirmDelete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RichField } from "@/components/admin/RichField";
import { plainText } from "@/lib/strength-style";
import { officeValidation } from "@/lib/contact-offices";
import { DEFAULT_RESOLUTION, IMAGE_RESOLUTIONS, isVideo, uniformImage } from "@/lib/image-resolution";
import { refreshHome, removeHomeFile, uploadHomeFile, useHomePreview } from "@/lib/home-highlights-admin";

type Table = "home_hero_slides" | "home_stats" | "home_journey_milestones" | "history_milestones" | "subsidiaries" | "management_system_items" | "careers_landing_cards" | "careers_badges" | "strength_pillars" | "strength_items" | "contact_offices";
export type Field = { key: string; label: string; required?: boolean; long?: boolean; max?: number; placeholder?: string; options?: { value: string; label: string }[]; rich?: boolean; plain?: boolean };
/** Optional extra file (e.g. a PDF) saved as "storage:" in `key`. */
export type DocField = { key: string; label: string; accept: string; hint: string };
type Row = Record<string, unknown> & { id: string; published: boolean; sort_order: number; image_url?: string | null };

export function HomeListEditor({ table, title, help, itemName, icon, fields, withImage, imageOptional, doc, filter, defaults, resolution }: {
  resolution?: boolean;
  table: Table; title: string; help: string; itemName: string; icon: LucideIcon; fields: Field[]; withImage?: boolean; imageOptional?: boolean;
  doc?: DocField; filter?: { key: string; value: string }; defaults?: Record<string, string>;
}) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const { data: rows = [] } = useQuery({ queryFn: async () => {
    let q = supabase.from(table).select("*").order("sort_order");
    if (filter) q = q.eq(filter.key as never, filter.value as never);
    const { data, error } = await q;
    if (error) throw error;
    return data as unknown as Row[];
  } , queryKey: ["admin-" + table, filter?.value ?? ""] });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-" + table] }); qc.invalidateQueries({ queryKey: ["page-list", table] }); refreshHome(qc); };
  async function toggle(r: Row) {
    if (table === "contact_offices" && !r.published) {
      const message = officeValidation(r, true);
      if (message) { toast.error(message); return; }
    }
    const { error } = await supabase.from(table).update({ published: !r.published }).eq("id", r.id);
    if (error) toast.error(error.message); else refresh();
  }
  async function move(i: number, dir: -1 | 1) {
    const a = rows[i], b = rows[i + dir];
    if (!a || !b) return;
    const [r1, r2] = await Promise.all([
      supabase.from(table).update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from(table).update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    if (r1.error || r2.error) toast.error((r1.error ?? r2.error)!.message); else refresh();
  }
  async function remove(r: Row) {
    if (!(await confirmDelete(`Delete "${plainText(String(r[fields[0]!.key] ?? ""))}"?`))) return;
    const { error } = await supabase.from(table).delete().eq("id", r.id);
    if (error) { toast.error(error.message); return; }
    await removeHomeFile(r.image_url);
    if (doc) await removeHomeFile(r[doc.key] as string | null);
    toast.success(`${itemName} deleted`); refresh();
  }
  const cols = fields.slice(0, 2);
  return (
    <section className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <p className="text-sm text-muted-foreground">{help}</p>
        </div>
        <Button onClick={() => setEditing("new")} className="neu-btn-gradient border-0"><Plus className="size-4" /> Add {itemName.toLowerCase()}</Button>
      </div>
      <table className="w-full text-sm">
        <thead className="sticky top-0 z-10 bg-surface text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="px-4 py-3">Order</th>{withImage && <th className="px-4 py-3">Photo</th>}{cols.map((c) => <th key={c.key} className="px-4 py-3">{c.label}</th>)}<th className="px-4 py-3">Live</th><th className="px-4 py-3 text-right">Actions</th></tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} className="border-t border-border align-middle">
              <td className="px-4 py-2">
                <div className="flex gap-1">
                  <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded border border-border p-1 disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                  <button aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="rounded border border-border p-1 disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                </div>
              </td>
              {withImage && <td className="px-4 py-2"><Thumb url={r.image_url ?? null} /></td>}
              {cols.map((c) => <td key={c.key} className="px-4 py-2"><p className="line-clamp-2">{plainText(String(r[c.key] ?? ""))}</p></td>)}
              <td className="px-4 py-2"><Switch checked={r.published} onCheckedChange={() => toggle(r)} aria-label="Live" /></td>
              <td className="px-4 py-2">
                <div className="flex justify-end gap-2">
                  <button aria-label="Edit" onClick={() => setEditing(r)} className="btn-grad-edit grid size-8 place-items-center rounded-md shadow-sm hover:opacity-90"><Pencil className="size-4" /></button>
                  <button aria-label="Delete" onClick={() => remove(r)} className="btn-grad-danger grid size-8 place-items-center rounded-md shadow-sm hover:opacity-90"><Trash2 className="size-4" /></button>
                </div>
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">Nothing here yet. Click "Add {itemName.toLowerCase()}".</td></tr>}
        </tbody>
      </table>
      {editing && <ItemDialog table={table} icon={icon} itemName={itemName} fields={fields} withImage={withImage} resolution={resolution} imageOptional={imageOptional} doc={doc} defaults={{ ...defaults, ...(filter ? { [filter.key]: filter.value } : {}) }} row={editing === "new" ? null : editing}
        nextOrder={(rows.at(-1)?.sort_order ?? 0) + 1} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
    </section>
  );
}

function Thumb({ url }: { url: string | null }) {
  const src = useHomePreview(url);
  return src ? <img src={src} alt="" className="h-12 w-20 rounded border border-border object-cover" /> : <div className="grid h-12 w-20 place-items-center rounded border border-dashed border-border text-[10px] text-muted-foreground">No photo</div>;
}

function ItemDialog({ resolution, table, icon, itemName, fields, withImage, imageOptional, doc, defaults, row, nextOrder, onClose, onSaved }: {
  resolution?: boolean | undefined;
  table: Table; icon: LucideIcon; itemName: string; fields: Field[]; withImage?: boolean | undefined; imageOptional?: boolean | undefined; doc?: DocField | undefined; defaults: Record<string, string>; row: Row | null; nextOrder: number; onClose: () => void; onSaved: () => void;
}) {
  const [f, setF] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((x) => [x.key, String(row?.[x.key] ?? defaults[x.key] ?? x.options?.[0]?.value ?? "")])));
  const imageDisplays = useSiteSettings().imageDisplays;
  const [docFile, setDocFile] = useState<File | null>(null);
  const [published, setPublished] = useState(row?.published ?? true);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [clearImage, setClearImage] = useState(false);
  const current = useHomePreview(row?.image_url);
  const [res, setRes] = useState<string>(DEFAULT_RESOLUTION);
  const [resChanged, setResChanged] = useState(false);
  async function save() {
    if (table === "contact_offices") {
      const message = officeValidation(f, published);
      if (message) { toast.error(message); return; }
    }
        if (withImage && !imageOptional && !file && !row?.image_url) { toast.error("Please upload a photo"); return; }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = { published, ...Object.fromEntries(fields.map((x) => [x.key, f[x.key]!.trim()])) };
      let upload: File | null = file;
      if (resolution && !upload && resChanged && row?.image_url && current && !isVideo(row.image_url) && !/\.gif$/i.test(row.image_url)) {
        const b = await (await fetch(current)).blob();
        upload = new File([b], "photo." + (b.type === "image/png" ? "png" : "jpg"), { type: b.type || "image/jpeg" });
        const stored = imageDisplays[imageDisplaySource(row.image_url)];
        if (stored) registerImageOptions(upload, { ...stored, resolution: IMAGE_RESOLUTIONS.find((x) => x.value === res)?.value ?? stored.resolution });
      }
      if (resolution && upload && !hasImageOptions(upload)) upload = await uniformImage(upload, res);
      else if (table !== "careers_badges" && withImage && upload && !hasImageOptions(upload) && upload.type.startsWith("image/")) upload = await uniformImage(upload, "1600x900");
      if (withImage && upload) payload["image_url"] = await uploadHomeFile(table, upload);
      else if (withImage && imageOptional && clearImage && row?.image_url) payload["image_url"] = null;
      if (doc && docFile) payload[doc.key] = await uploadHomeFile(table, docFile);
      const { error } = row
        ? await supabase.from(table).update(payload as never).eq("id", row.id)
        : await supabase.from(table).insert({ ...defaults, ...payload, sort_order: nextOrder } as never);
      if (error) throw new Error(error.message);
      if ((payload["image_url"] !== undefined && payload["image_url"] !== row?.image_url || (imageOptional && clearImage)) && row?.image_url) await removeHomeFile(row.image_url);
      if (doc && docFile && row) await removeHomeFile(row[doc.key] as string | null);
      toast.success(published ? "Saved — now live on the website" : "Saved as hidden");
      onSaved();
    } catch (e) { toast.error((e as Error).message); } finally { setSaving(false); }
  }
  return (
    <AdminDialog icon={icon} wide title={row ? `Edit ${itemName.toLowerCase()}` : `Add ${itemName.toLowerCase()}`} onClose={onClose}
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={saving} className="neu-btn-gradient border-0">{saving ? "Saving…" : row ? "Save changes" : `Add ${itemName.toLowerCase()}`}</Button></>}>
      <FormSection title="Details">
        {table === "contact_offices" ? <>
          {fields.filter((x) => x.key === "title" || x.key === "address").map((x) => <div key={x.key}>
            <Label>{x.label}</Label>
            {x.long ? <Textarea aria-label={x.label} rows={2} maxLength={x.max} value={f[x.key] ?? ""} onChange={(e) => setF({ ...f, [x.key]: e.target.value })} />
              : <Input aria-label={x.label} maxLength={x.max} value={f[x.key] ?? ""} onChange={(e) => setF({ ...f, [x.key]: e.target.value })} />}
          </div>)}
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.filter((x) => x.key === "phone" || x.key === "email").map((x) => <div key={x.key}>
              <Label>{x.label}</Label><Input aria-label={x.label} type={x.key === "email" ? "email" : "text"} maxLength={x.max} value={f[x.key] ?? ""} onChange={(e) => setF({ ...f, [x.key]: e.target.value })} />
            </div>)}
          </div>
        </> : <>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.filter((x) => !x.long).map((x) => x.options ? (
            <div key={x.key}><Label>{x.label}</Label>
              <select aria-label={x.label} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={f[x.key]} onChange={(e) => setF({ ...f, [x.key]: e.target.value })}>
                {x.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select></div>
          ) : !x.plain ? <div key={x.key} className="sm:col-span-2"><RichField label={x.label} max={x.max ?? 200} value={f[x.key] ?? ""} onChange={(v) => setF({ ...f, [x.key]: v })} /></div> : (
            <div key={x.key}><Label>{x.label}</Label><Input aria-label={x.label} maxLength={x.max ?? 200} placeholder={x.placeholder} value={f[x.key]} onChange={(e) => setF({ ...f, [x.key]: e.target.value })} /></div>
          ))}
        </div>
        {fields.filter((x) => x.long).map((x) => !x.plain ? <RichField key={x.key} long label={x.label} max={x.max ?? 800} value={f[x.key] ?? ""} onChange={(v) => setF({ ...f, [x.key]: v })} /> : (
          <div key={x.key}><Label>{x.label}</Label><Textarea aria-label={x.label} rows={3} maxLength={x.max ?? 800} placeholder={x.placeholder} value={f[x.key]} onChange={(e) => setF({ ...f, [x.key]: e.target.value })} /></div>
        ))}
        </>}
        <label className="flex items-center gap-3 text-sm"><Switch checked={published} onCheckedChange={setPublished} /> Live on website</label>
      </FormSection>
      {withImage && (
        <FormSection title={row ? "Photo (upload a new one to replace)" : imageOptional ? "Photo (optional)" : "Photo *"}>
          {row?.image_url && !file && !clearImage && (
            <div className="flex items-center gap-3">
              {current && resolution && isVideo(row.image_url) ? <video src={current} muted loop autoPlay playsInline className="h-24 max-w-[260px] rounded border border-border object-cover" /> : current ? <img src={current} alt="Current" className="h-24 max-w-[260px] rounded border border-border object-contain" /> : <span className="text-sm text-muted-foreground">A photo is saved.</span>}
              {imageOptional && <Button type="button" variant="outline" size="sm" onClick={() => setClearImage(true)}><Trash2 className="size-4" /> Remove photo</Button>}
            </div>
          )}
          {clearImage && !file && <p className="text-sm text-muted-foreground">Photo will be removed when you save. <button type="button" className="underline" onClick={() => setClearImage(false)}>Undo</button></p>}
          <FileDropzone imageOptions={table !== "careers_badges"} imageRef={clearImage || isVideo(row?.image_url) ? null : row?.image_url as string | undefined} file={file} onFile={(x) => { setFile(x); if (x) setClearImage(false); }} accept={resolution ? "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" : "image/png,image/jpeg,image/webp"} hint={resolution ? "Photo, GIF or video (MP4/WebM, up to 50 MB)." : "PNG, JPG or WebP."} />
          {resolution && (
            <div><Label>Image resolution</Label>
              <select aria-label="Image resolution" className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={res} onChange={(e) => { setRes(e.target.value); setResChanged(true); }}>
                {IMAGE_RESOLUTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <p className="mt-1 text-xs text-muted-foreground">Photos are cropped to the same 16:9 shape and resized when you save (never stretched). GIFs and videos are kept as uploaded and shown full-screen. Choose a size without uploading to resize the current photo.</p>
            </div>
          )}
        </FormSection>
      )}
      {doc && (
        <FormSection title={doc.label}>
          {typeof row?.[doc.key] === "string" && !docFile && <p className="text-sm text-muted-foreground">A file is attached. Upload a new one to replace it.</p>}
          <FileDropzone file={docFile} onFile={setDocFile} accept={doc.accept} hint={doc.hint} />
        </FormSection>
      )}
    </AdminDialog>
  );
}
