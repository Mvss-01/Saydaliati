import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase } from "@/lib/supabase";

const requestSchema = z.object({
  image: z.string().min(1).max(14_000_000),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]),
});

const extractionSchema = z.object({
  medicaments: z.array(
    z.object({
      name: z.string(),
      molecule: z.string().nullable(),
      strength: z.string().nullable(),
      form: z.string().nullable(),
      confidence: z.enum(["high", "medium", "low"]),
      productId: z.string().nullable(),
    }),
  ).max(30),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success || !/^[A-Za-z0-9+/]+={0,2}$/.test(parsed.data?.image ?? "")) {
    return NextResponse.json({ error: "Provide a valid base64 medicine photo." }, { status: 400 });
  }

  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Image identification is not configured on the server." }, { status: 503 });
  }

  try {
    const { data: products, error } = await getSupabase()
      .from("products")
      .select("id, name, dci, forme")
      .order("name");
    if (error) throw new Error(`Could not load the product catalogue: ${error.message}`);

    const catalog: Array<{ id: string; name: string; molecule: string; form: string }> = (
      products || []
    ).map((product: { id: string | number; name: string; dci: string | null; forme: string | null }) => ({
      id: String(product.id),
      name: product.name,
      molecule: product.dci || "",
      form: product.forme || "",
    }));
    const productIds = new Set(catalog.map((product) => product.id));
    const llm = new ChatGoogleGenerativeAI({
      apiKey,
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      temperature: 0,
    }).withStructuredOutput(extractionSchema);

    const extraction = await llm.invoke([
      {
        role: "system",
        content:
          "You extract medicine product details from medicine packaging or prescriptions. Do not identify or repeat patient names, addresses, dates of birth, or other personal information. Never infer dosage instructions. Return only clearly visible medicine names and details. Match productId only when the photographed medicine clearly matches an entry in the supplied catalogue; otherwise use null.",
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Extract every clearly identifiable medicine. Keep the product name as printed when legible. Include molecule, strength and dosage form only when visible or reliably identifiable. Use null for unknown optional details. Catalogue (id, name, molecule, form): ${JSON.stringify(catalog)}`,
          },
          {
            type: "image_url",
            image_url: `data:${parsed.data.mediaType};base64,${parsed.data.image}`,
          },
        ],
      },
    ]);

    return NextResponse.json({
      medicaments: extraction.medicaments.map((medicine) => ({
        ...medicine,
        productId: medicine.productId && productIds.has(medicine.productId) ? medicine.productId : null,
      })),
    });
  } catch (error) {
    console.error("Medicine image identification failed:", error);
    return NextResponse.json(
      { error: "Could not identify medicines right now. Please try again with a clearer image." },
      { status: 502 },
    );
  }
}
