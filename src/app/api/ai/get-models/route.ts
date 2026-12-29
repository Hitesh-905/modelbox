import { NextResponse } from "next/server";

interface OpenRouterModel {
  id: string;
  name: string;
  description?: string;
  context_length?: number;
  architecture?: {
    modality?: string;
    tokenizer?: string;
    [key: string]: unknown;
  };
  pricing?: {
    prompt?: string;
    completion?: string;
    request?: string;
    [key: string]: unknown;
  };
  top_provider?: Record<string, unknown>;
}

export async function GET() {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/models", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = (await response.json()) as { data: OpenRouterModel[] };

    // Filter only free models (prompt and completion price === 0)
    const freeModels = data.data.filter((model) => {
      const promptPrice = parseFloat(model.pricing?.prompt || "0");
      const completionPrice = parseFloat(model.pricing?.completion || "0");
      return promptPrice === 0 && completionPrice === 0;
    });

    // Format the response
    const formattedModels = freeModels.map((model) => ({
      id: model.id,
      name: model.name,
      description: model.description,
      context_length: model.context_length,
      architecture: model.architecture,
      pricing: model.pricing,
      top_provider: model.top_provider,
    }));

    return NextResponse.json({ models: formattedModels });
  } catch (error) {
    console.error("Error fetching OpenRouter models:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch models";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
