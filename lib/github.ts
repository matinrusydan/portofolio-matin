export interface ContributionDay {
  date: string;
  count: number;
  level:
    | "NONE"
    | "FIRST_QUARTILE"
    | "SECOND_QUARTILE"
    | "THIRD_QUARTILE"
    | "FOURTH_QUARTILE";
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface ContributionMonth {
  name: string;
  year: number;
  totalWeeks: number;
}

export interface GithubContributionsData {
  totalContributions: number;
  weeks: ContributionWeek[];
  months: ContributionMonth[];
}

interface RawContributionDay {
  date: string;
  contributionCount: number;
  contributionLevel: ContributionDay["level"];
}

interface RawContributionWeek {
  contributionDays: RawContributionDay[];
}

interface RawContributionMonth {
  name: string;
  year: number;
  totalWeeks: number;
}

interface RawGithubGraphQLResponse {
  errors?: Array<{ message?: string }>;
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions: number;
          weeks: RawContributionWeek[];
          months: RawContributionMonth[];
        };
      };
    };
  };
}

const GITHUB_GRAPHQL_API = "https://api.github.com/graphql";

const GET_CONTRIBUTIONS_QUERY = `
  query($username: String!) {
    user(login: $username) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          months {
            name
            year
            firstDay
            totalWeeks
          }
          weeks {
            firstDay
            contributionDays {
              contributionCount
              contributionLevel
              date
              weekday
            }
          }
        }
      }
    }
  }
`;

export async function fetchGithubContributions(
  username: string,
): Promise<GithubContributionsData> {
  const token = process.env.GITHUB_PAT;

  if (!token) {
    console.warn(
      "⚠️ GITHUB_PAT is not defined. Returning fallback empty contribution data.",
    );
    return getFallbackData();
  }

  try {
    const res = await fetch(GITHUB_GRAPHQL_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: GET_CONTRIBUTIONS_QUERY,
        variables: { username },
      }),
      // Cache the response on the server side for 12 hours (43200 seconds)
      next: {
        revalidate: 43200,
      },
    });

    if (!res.ok) {
      throw new Error(`GitHub GraphQL API responded with status ${res.status}`);
    }

    const json = (await res.json()) as RawGithubGraphQLResponse;

    if (json.errors && json.errors.length > 0) {
      throw new Error(json.errors[0].message || "GraphQL API error");
    }

    const calendar =
      json.data?.user?.contributionsCollection?.contributionCalendar;

    if (!calendar) {
      throw new Error(
        "Failed to parse contribution calendar from GitHub response",
      );
    }

    // Map GraphQL response to our application model
    const weeks: ContributionWeek[] = calendar.weeks.map((week) => ({
      contributionDays: week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: day.contributionLevel,
      })),
    }));

    const months: ContributionMonth[] = calendar.months.map((month) => ({
      name: month.name,
      year: month.year,
      totalWeeks: month.totalWeeks,
    }));

    return {
      totalContributions: calendar.totalContributions,
      weeks,
      months,
    };
  } catch (error) {
    console.error("❌ Error fetching GitHub contributions:", error);
    return getFallbackData();
  }
}

// Generate fallback empty contribution data (1 year / 53 weeks of 0 contributions)
function getFallbackData(): GithubContributionsData {
  const weeks: ContributionWeek[] = [];
  const today = new Date();
  const startDate = new Date();
  startDate.setFullYear(today.getFullYear() - 1);
  // Shift to previous Sunday
  const startDay = startDate.getDay();
  startDate.setDate(startDate.getDate() - startDay);

  const current = new Date(startDate);
  for (let w = 0; w < 53; w++) {
    const contributionDays: ContributionDay[] = [];
    for (let d = 0; d < 7; d++) {
      contributionDays.push({
        date: current.toISOString().split("T")[0],
        count: 0,
        level: "NONE",
      });
      current.setDate(current.getDate() + 1);
    }
    weeks.push({ contributionDays });
  }

  return {
    totalContributions: 0,
    weeks,
    months: [
      { name: "Jan", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Feb", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Mar", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Apr", year: today.getFullYear(), totalWeeks: 4 },
      { name: "May", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Jun", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Jul", year: today.getFullYear(), totalWeeks: 5 },
      { name: "Aug", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Sep", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Oct", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Nov", year: today.getFullYear(), totalWeeks: 4 },
      { name: "Dec", year: today.getFullYear(), totalWeeks: 5 },
    ],
  };
}
