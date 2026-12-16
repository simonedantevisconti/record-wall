import { S3Client, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
// Public playback is intended only for recordings authorized for online distribution.
const records = [
  {
    "id": 1,
    "audio": "rehab.mp3"
  },
  {
    "id": 2,
    "audio": "amy.mp3"
  },
  {
    "id": 3,
    "audio": "innamorato.mp3"
  },
  {
    "id": 4,
    "audio": "blu-celeste.mp3"
  },
  {
    "id": 5,
    "audio": "gemelli.mp3"
  },
  {
    "id": 6,
    "audio": "colpa-delle-favole.mp3"
  },
  {
    "id": 7,
    "audio": "10.mp3"
  },
  {
    "id": 8,
    "audio": "get-rich-or-die-trying.mp3"
  },
  {
    "id": 9,
    "audio": "nevermind.mp3"
  },
  {
    "id": 10,
    "audio": "otis-blue.mp3"
  },
  {
    "id": 11,
    "audio": "the-dark-side-of-the-moon.mp3"
  },
  {
    "id": 12,
    "audio": "the-notorious-bog-greatest-hits.mp3"
  },
  {
    "id": 13,
    "audio": "burattino-senza-fili.mp3"
  },
  {
    "id": 14,
    "audio": "new-morning.mp3"
  },
  {
    "id": 15,
    "audio": "whats-the-story-morning-glory.mp3"
  },
  {
    "id": 16,
    "audio": "pappa-di-latte.mp3"
  },
  {
    "id": 17,
    "audio": "story-of-a-broken-heart.mp3"
  },
  {
    "id": 18,
    "audio": "octoplus.mp3"
  },
  {
    "id": 19,
    "audio": "bohemian-rhapsody.mp3"
  },
  {
    "id": 20,
    "audio": "appetite-for-destruction.mp3"
  },
  {
    "id": 21,
    "audio": "kind-of-blue.mp3"
  },
  {
    "id": 22,
    "audio": "rimmel.mp3"
  },
  {
    "id": 23,
    "audio": "london-calling.mp3"
  },
  {
    "id": 24,
    "audio": "in-a-mellow-tone.mp3"
  },
  {
    "id": 25,
    "audio": "la-vie-en-rose.mp3"
  },
  {
    "id": 26,
    "audio": "classic-music-masterpiece.mp3"
  },
  {
    "id": 27,
    "audio": "la-donna-cannone.mp3"
  },
  {
    "id": 28,
    "audio": "ray-charles-sings.mp3"
  },
  {
    "id": 29,
    "audio": "for-president.mp3"
  },
  {
    "id": 30,
    "audio": "foreign-affair.mp3"
  },
  {
    "id": 31,
    "audio": "persona.mp3"
  },
  {
    "id": 32,
    "audio": "the-best-of.mp3"
  },
  {
    "id": 33,
    "audio": "808s-&-heartbreak.mp3"
  },
  {
    "id": 34,
    "audio": "whitney-houston.mp3"
  },
  {
    "id": 35,
    "audio": "disney-songs-the-satchmo-way.mp3"
  },
  {
    "id": 36,
    "audio": "live-at-montreux-1969.mp3"
  },
  {
    "id": 37,
    "audio": "straight-outta-compton.mp3"
  },
  {
    "id": 38,
    "audio": "ullalla.mp3"
  },
  {
    "id": 39,
    "audio": "i-grandi-successi.mp3"
  },
  {
    "id": 40,
    "audio": "solo.mp3"
  },
  {
    "id": 41,
    "audio": "la-voce-del-padrone.mp3"
  },
  {
    "id": 42,
    "audio": "the-best-of-sinatra.mp3"
  },
  {
    "id": 43,
    "audio": "emzoioni.mp3"
  },
  {
    "id": 44,
    "audio": "dirty-work.mp3"
  },
  {
    "id": 45,
    "audio": "profile.mp3"
  },
  {
    "id": 46,
    "audio": "visitor.mp3"
  }
];
const reply = (statusCode, data) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(data),
});
export async function handler(event) {
  if (event.httpMethod !== "POST") return reply(405, { error: "Method not allowed" });
  const { R2_ACCOUNT_ID, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
  if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME ||
      (!R2_ENDPOINT && !R2_ACCOUNT_ID)) return reply(503, { error: "Configuration missing" });
  let input;
  try { input = JSON.parse(event.body || "{}"); } catch { return reply(400, { error: "Invalid request" }); }
  if (!input || !Number.isInteger(input.id)) return reply(400, { error: "Invalid record" });
  const record = records.find(item => item.id === input.id);
  if (!record?.audio) return reply(404, { error: "Unknown record" });
  const client = new S3Client({
    region: "auto",
    endpoint: R2_ENDPOINT || `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });
  const object = { Bucket: R2_BUCKET_NAME, Key: record.audio };
  try {
    const metadata = await client.send(new HeadObjectCommand(object));
    if ((metadata.ContentLength || 0) < 128) return reply(422, { error: "Invalid audio file" });
    const url = await getSignedUrl(client, new GetObjectCommand(object), { expiresIn: 900 });
    return reply(200, { url });
  } catch (error) {
    if (error?.$metadata?.httpStatusCode === 404) return reply(404, { error: "Audio unavailable" });
    return reply(502, { error: "Storage unavailable" });
  } finally { client.destroy(); }
}
