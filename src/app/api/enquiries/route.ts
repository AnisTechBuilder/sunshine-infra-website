import { type NextRequest } from "next/server";
import { handleEnquirySubmission } from "@/lib/enquiry-handler";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  return handleEnquirySubmission(request);
}
