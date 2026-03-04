"use server";

import { getLatestVideos, getMockVideos, YouTubeVideo } from "@/lib/youtube";

export async function fetchYoutubeVideos(
  count: number = 3
): Promise<YouTubeVideo[]> {
  try {
    // 개발 환경에서만 실행되는 디버깅 코드
    console.log("환경 변수 확인:");
    console.log("API_KEY 존재 여부:", !!process.env.YOUTUBE_API_KEY);
    console.log("CHANNEL_ID 존재 여부:", !!process.env.YOUTUBE_CHANNEL_ID);

    // API 키가 없는 경우 모의 데이터 사용
    if (!process.env.YOUTUBE_API_KEY) {
      console.log("API 키가 없어 모의 데이터를 사용합니다.");
      const mockVideos = getMockVideos();
      console.log("모의 데이터:", mockVideos);
      return mockVideos;
    }

    // API 키가 있으면 실제 YouTube API 호출 시도
    try {
      console.log("YouTube API 호출 시도...");
      const videos = await getLatestVideos(count);

      if (videos.length === 0) {
        console.log(
          "YouTube API에서 비디오를 가져오지 못했습니다. 모의 데이터로 대체합니다."
        );
        return getMockVideos();
      }

      //console.log("YouTube API에서 가져온 비디오:", videos);
      return videos;
    } catch (apiError) {
      console.error("YouTube API 호출 실패:", apiError);
      console.log("API 오류로 인해 모의 데이터로 대체합니다.");
      return getMockVideos();
    }
  } catch (error) {
    console.error("YouTube 비디오를 가져오는 중 오류 발생:", error);
    console.log("오류로 인해 모의 데이터로 대체합니다.");
    return getMockVideos();
  }
}
