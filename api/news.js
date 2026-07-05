export default async function handler(req, res) {
  const { endpoint = "top-headlines", ...params } = req.query;
  const query = new URLSearchParams({
    ...params,
    apikey: process.env.GNEWS_KEY,
  });

  const gnewsRes = await fetch(`https://gnews.io/api/v4/${endpoint}?${query}`);
  const data = await gnewsRes.json();

  res.status(gnewsRes.status).json(data);
}
