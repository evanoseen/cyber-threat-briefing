import { YoutubeTranscript } from "youtube-transcript";

const SEGMENT_DURATION_SECONDS = 300; // grab ~5 min of transcript from timestamp

export async function fetchTranscriptSegment(
  videoId: string,
  startSeconds: number
): Promise<string> {
  let transcript;
  try {
    transcript = await YoutubeTranscript.fetchTranscript(videoId);
  } catch (err) {
    throw new Error(`YouTube transcript fetch failed for ${videoId}: ${String(err)}`);
  }

  if (!transcript || transcript.length === 0) {
    throw new Error(`No transcript available for video ${videoId}`);
  }

  // Filter to the segment starting from the timestamp
  const endSeconds = startSeconds + SEGMENT_DURATION_SECONDS;
  const segment = transcript.filter((entry) => {
    const entryStart = entry.offset / 1000;
    return entryStart >= startSeconds && entryStart <= endSeconds;
  });

  // If no entries found at that timestamp, fall back to full transcript
  const entries = segment.length > 0 ? segment : transcript.slice(0, 60);

  return entries
    .map((e) => e.text)
    .join(" ")
    .replace(/\[.*?\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
