import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase } from "@/lib/supabase";

const MAX_CATALOG_ITEMS = 500;

const requestSchema = z.object({
  image: z.string().min(1).max(14_000_000),
  mediaType: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
  ]),
});

// Avoid .nullable() here so Zod-to-Gemini response_schema conversion does not
// emit invalid list/union "type" fields for Gemini's protobuf schema.
const extractionSchema = z.object({
  medicaments: z
    .array(
      z.object({
        name: z.string(),
        molecule: z.string().optional(),
        strength: z.string().optional(),
        form: z.string().optional(),
        confidence: z.enum(["high", "medium", "low"]),
        productId: z.string().optional(),
      }),
    )
    .max(30),
});

function cleanNullableString(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === "null") return null;
  return trimmed;
}

function normalizeBase64(raw: string): string | null {
  const withoutPrefix = raw.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  if (!withoutPrefix || withoutPrefix.length % 4 === 1) {
    return null;
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(withoutPrefix)) {
    return null;
  }
  return withoutPrefix;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid base64 medicine photo." },
      { status: 400 },
    );
  }

  const cleanBase64 = normalizeBase64(parsed.data.image);
  if (!cleanBase64) {
    return NextResponse.json(
      { error: "Provide a valid base64 medicine photo." },
      { status: 400 },
    );
  }

  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Image identification is not configured on the server." },
      { status: 503 },
    );
  }

  let catalog: Array<{ id: string; name: string; molecule: string; form: string }> = [];
  try {
    const { data: products, error } = await getSupabase()
      .from("products")
      .select("id, name, dci, forme")
      .order("name")
      .limit(MAX_CATALOG_ITEMS);

    if (error) {
      throw new Error(`Could not load the product catalogue: ${error.message}`);
    }

    catalog = (products || []).map(
      (product: { id: string | number; name: string; dci: string | null; forme: string | null }) => ({
        id: String(product.id),
        name: product.name,
        molecule: product.dci || "",
        form: product.forme || "",
      }),
    );
  } catch (error) {
    console.error("Catalogue lookup failed before medicine identification:", error);
    return NextResponse.json(
      { error: "Could not load product catalogue right now. Please try again." },
      { status: 500 },
    );
  }

  const productIds = new Set(catalog.map((product) => product.id));

  try {
    const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash";
    const llm = new ChatGoogleGenerativeAI({
      apiKey,
      model: modelName,
      temperature: 0,
    }).withStructuredOutput(extractionSchema);

    const extraction = await llm.invoke([
      {
        role: "system",
        content:
          "You extract medicine product details from medicine packaging or prescriptions. Do not identify or repeat patient names, addresses, dates of birth, or other personal information. Never infer dosage instructions. Return only clearly visible medicine names and details. Match productId only when the photographed medicine clearly matches an entry in the supplied catalogue; otherwise omit productId.",
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Extract every clearly identifiable medicine. Keep the product name as printed when legible. Include molecule, strength and dosage form only when visible or reliably identifiable; omit unknown optional details. Catalogue (id, name, molecule, form): ${JSON.stringify(catalog)}`,
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${parsed.data.mediaType};base64,${cleanBase64}`,
            },
          },
        ],
      },
    ]);

    return NextResponse.json({
      medicaments: extraction.medicaments.map((medicine) => {
        const candidateId = cleanNullableString(medicine.productId);
        return {
          name: medicine.name,
          molecule: cleanNullableString(medicine.molecule),
          strength: cleanNullableString(medicine.strength),
          form: cleanNullableString(medicine.form),
          confidence: medicine.confidence,
          productId: candidateId && productIds.has(candidateId) ? candidateId : null,
        };
      }),
    });
  } catch (error) {
    console.error("Medicine image identification failed:", error);
    return NextResponse.json(
      {
        error:
          "Could not identify medicines right now. Please try again with a clearer image.",
      },
      { status: 502 },
    );
  }
}