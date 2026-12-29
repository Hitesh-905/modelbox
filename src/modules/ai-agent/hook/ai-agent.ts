import { useQuery } from "@tanstack/react-query";

export interface AIModel {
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

interface GetModelsResponse {
  models: AIModel[];
}

export const useAIModels = () => {
  return useQuery<GetModelsResponse>({
    queryKey: ["ai-models"],
    queryFn: () => fetch("/api/ai/get-models").then((res) => res.json()),
  });
};
