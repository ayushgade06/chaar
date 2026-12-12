import { NextResponse } from "next/server";
import { handle } from "@/lib/http";
import { impactStats } from "@/lib/queries";

export const GET = handle(async () => NextResponse.json(await impactStats()));
