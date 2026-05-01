import { getBoard } from "@/lib/board/store";
import { DoctorsClient } from "../_components/DoctorsClient";

export const dynamic = "force-dynamic";

export default async function DoctorsPage() {
  const board = await getBoard();
  return <DoctorsClient initial={board.doctors} />;
}
