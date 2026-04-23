import "server-only";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function synthesise<T>(
  systemPrompt: string,
  userMessage: string,
  toolSchema: Record<string, unknown>
): Promise<T> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: systemPrompt,
    tools: [
      {
        name: "output",
        description: "Return the structured analysis result",
        input_schema: toolSchema as Anthropic.Tool["input_schema"],
      },
    ],
    tool_choice: { type: "tool", name: "output" },
    messages: [{ role: "user", content: userMessage }],
  });

  const toolBlock = response.content.find(
    (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
  );

  if (!toolBlock) {
    throw new Error("Claude did not return structured output");
  }

  return toolBlock.input as T;
}
