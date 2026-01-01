import { LeetCodeStats } from '../types';

const API_BASE_URL = 'https://alfa-leetcode-api.onrender.com';

export const fetchLeetCodeStats = async (username: string): Promise<LeetCodeStats> => {
  try {
    // We use Promise.all to fetch multiple endpoints in parallel for speed
    const [solvedRes, profileRes, langRes, calendarRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/${username}/solved`),
        fetch(`${API_BASE_URL}/${username}`),
        fetch(`${API_BASE_URL}/${username}/languageStats`),
        fetch(`${API_BASE_URL}/${username}/calendar`) // Note: This endpoint varies by proxy version, usually returns a stringified JSON map
    ]);

    // Helper to get data or default
    const getData = async (res: PromiseSettledResult<Response>) => {
        if (res.status === 'fulfilled' && res.value.ok) {
            return await res.value.json();
        }
        return null;
    };

    const solvedData = await getData(solvedRes);
    const profileData = await getData(profileRes);
    const langData = await getData(langRes);
    const calendarDataRaw = await getData(calendarRes);

    if (!solvedData || !solvedData.solvedProblem) {
         throw new Error('User not found or API unavailable');
    }

    // Process Submission Calendar
    // The API often returns submissionCalendar as a JSON string string inside the object
    let submissionCalendar: Record<string, number> = {};
    try {
        if (calendarDataRaw && calendarDataRaw.submissionCalendar) {
            submissionCalendar = typeof calendarDataRaw.submissionCalendar === 'string' 
                ? JSON.parse(calendarDataRaw.submissionCalendar) 
                : calendarDataRaw.submissionCalendar;
        }
    } catch (e) {
        console.warn("Failed to parse calendar", e);
    }

    // Process Languages
    let languageStats: Array<{ languageName: string; problemsSolved: number }> = [];
    if (langData && langData.matchedUser && langData.matchedUser.languageProblemCount) {
        languageStats = langData.matchedUser.languageProblemCount;
    } else if (Array.isArray(langData)) {
         languageStats = langData; // Some endpoints return array directly
    }

    return {
      status: 'success',
      username: username,
      totalSolved: solvedData.solvedProblem || 0,
      easySolved: solvedData.easySolved || 0,
      mediumSolved: solvedData.mediumSolved || 0,
      hardSolved: solvedData.hardSolved || 0,
      acceptanceRate: 0,
      ranking: profileData?.ranking || 0,
      contributionPoints: profileData?.contributionPoint || 0,
      reputation: profileData?.reputation || 0,
      submissionCalendar,
      languageStats
    };

  } catch (error) {
    console.error("Error fetching LeetCode data:", error);
    return {
      status: 'error',
      message: error instanceof Error ? error.message : "Unknown error",
      username,
      totalSolved: 0,
      easySolved: 0,
      mediumSolved: 0,
      hardSolved: 0,
      acceptanceRate: 0,
      ranking: 0,
      contributionPoints: 0,
      reputation: 0,
      submissionCalendar: {},
      languageStats: []
    };
  }
};

export const getDemoData = (username: string): LeetCodeStats => {
    // Generate fake calendar data for the last year
    const calendar: Record<string, number> = {};
    const now = Math.floor(Date.now() / 1000);
    for (let i = 0; i < 365; i++) {
        // Randomly skip days to simulate reality
        if (Math.random() > 0.3) {
            const date = now - (i * 86400);
            calendar[date.toString()] = Math.floor(Math.random() * 5) + 1;
        }
    }

    return {
        status: 'success',
        username: username || "DemoUser",
        totalSolved: 452,
        easySolved: 120,
        mediumSolved: 280,
        hardSolved: 52,
        acceptanceRate: 64.5,
        ranking: 12450,
        contributionPoints: 1200,
        reputation: 45,
        submissionCalendar: calendar,
        languageStats: [
            { languageName: "C++", problemsSolved: 210 },
            { languageName: "Python3", problemsSolved: 150 },
            { languageName: "JavaScript", problemsSolved: 92 }
        ]
    };
};
