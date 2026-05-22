import { NextRequest, NextResponse } from "next/server";
import { fetchGithubContributions } from "@/lib/github";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const username = process.env.GITHUB_USERNAME;

  if (!username) {
    return NextResponse.json(
      { error: "GITHUB_USERNAME is not configured on the server" },
      { status: 500 }
    );
  }

  try {
    const data = await fetchGithubContributions(username);
    
    // Add caching headers: cache for 12 hours, allow stale-while-revalidate for 10 minutes
    const headers = {
      "Cache-Control": "public, s-maxage=43200, stale-while-revalidate=600",
    };

    return NextResponse.json(data, { status: 200, headers });
  } catch (error) {
    console.error("Route handler error fetching contributions:", error);
    return NextResponse.json(
      { error: "Failed to fetch contribution data" },
      { status: 500 }
    );
  }
}
