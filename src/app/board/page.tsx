import { getBoard } from "@/lib/board/store";
import { BoardClient } from "./_components/BoardClient";

export const dynamic = "force-dynamic";

export default async function BoardPage() {
  const board = await getBoard();
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
  return <BoardClient initial={board} hasGeminiKey={hasGeminiKey} />;
}
