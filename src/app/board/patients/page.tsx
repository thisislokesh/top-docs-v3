import { getBoard } from "@/lib/board/store";
import { PatientsClient } from "../_components/PatientsClient";

export const dynamic = "force-dynamic";

export default async function PatientsPage() {
  const board = await getBoard();
  return <PatientsClient leads={board.leads} doctors={board.doctors} />;
}
