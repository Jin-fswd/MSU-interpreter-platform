import { google } from "googleapis";

const API_KEY = process.env.YOUTUBE_API_KEY;
const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID; // 채널 ID

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  videoUrl: string;
}

export async function getLatestVideos(maxResults = 3): Promise<YouTubeVideo[]> {
  try {
    if (!API_KEY) {
      console.error("YouTube API Key가 설정되지 않았습니다.");
      return [];
    }

    if (!CHANNEL_ID) {
      console.error("YouTube Channel ID가 설정되지 않았습니다.");
      return [];
    }

    const youtube = google.youtube({
      version: "v3",
      auth: API_KEY,
    });

    // 채널의 업로드 플레이리스트 ID 가져오기
    const channelResponse = await youtube.channels.list({
      part: ["contentDetails"],
      id: [CHANNEL_ID],
    });

    const uploadPlaylistId =
      channelResponse.data.items?.[0]?.contentDetails?.relatedPlaylists
        ?.uploads;

    if (!uploadPlaylistId) {
      console.error("채널의 업로드 플레이리스트를 찾을 수 없습니다.");
      return [];
    }

    // 플레이리스트에서 최신 비디오 가져오기
    const playlistResponse = await youtube.playlistItems.list({
      part: ["snippet"],
      playlistId: uploadPlaylistId,
      maxResults,
    });

    if (
      !playlistResponse.data.items ||
      playlistResponse.data.items.length === 0
    ) {
      return [];
    }

    // 비디오 정보 매핑
    const videos: YouTubeVideo[] = playlistResponse.data.items.map((item) => {
      const snippet = item.snippet!;
      const videoId = snippet.resourceId?.videoId || "";

      return {
        id: videoId,
        title: snippet.title || "",
        description: snippet.description || "",
        thumbnailUrl:
          snippet.thumbnails?.high?.url ||
          snippet.thumbnails?.medium?.url ||
          snippet.thumbnails?.default?.url ||
          "",
        publishedAt: snippet.publishedAt || "",
        videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      };
    });

    return videos;
  } catch (error) {
    console.error("YouTube API 요청 중 오류 발생:", error);
    return [];
  }
}

// 목데이터 ㅎ
export function getMockVideos(): YouTubeVideo[] {
  return [
    {
      id: "video1",
      title: "Mason the Interpreter의 첫 번째 비디오",
      description: "Mason the Interpreter 채널의 첫 번째 샘플 비디오입니다.",
      thumbnailUrl: "/images/other/imsi.png",
      publishedAt: "2023-01-01T00:00:00Z",
      videoUrl: "https://www.youtube.com/watch?v=sample1",
    },
    {
      id: "video2",
      title: "Mason the Interpreter의 두 번째 비디오",
      description: "Mason the Interpreter 채널의 두 번째 샘플 비디오입니다.",
      thumbnailUrl: "/images/other/imsi.png",
      publishedAt: "2023-01-02T00:00:00Z",
      videoUrl: "https://www.youtube.com/watch?v=sample2",
    },
    {
      id: "video3",
      title: "Mason the Interpreter의 세 번째 비디오",
      description: "Mason the Interpreter 채널의 세 번째 샘플 비디오입니다.",
      thumbnailUrl: "/images/other/imsi.png",
      publishedAt: "2023-01-03T00:00:00Z",
      videoUrl: "https://www.youtube.com/watch?v=sample3",
    },
  ];
}
