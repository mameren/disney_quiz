import { NextResponse } from 'next/server';
import { generateText, extractJson } from '@/lib/ai/gemini';
import { errorResponse } from '@/lib/validation';

const NEWS_URL = 'https://www.tokyodisneyresort.jp/tdr/news.html';
const MAX_HTML_CHARS = 50000;

export async function POST() {
  try {
    const response = await fetch(NEWS_URL);
    if (!response.ok) throw new Error(`Failed to fetch news: ${response.statusText}`);
    const cleanText = (await response.text())
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gim, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gim, '')
      .replace(/<!--[\s\S]*?-->/g, '');

    const prompt = `
    以下のHTMLソースは東京ディズニーリゾートのニュースページです。
    ここから「最新のイベント」や「新しいグッズ」「新しいメニュー」などの情報を読み取り、
    ディズニーファンが楽しめるクイズを3問～5問作成してください。

    条件:
    1. 最新情報に基づいたクイズであること。
    2. JSON形式で出力すること。
    3. JSONの形式は以下の配列フォーマットを厳守すること。

    [
      {
        "id": "unique_id_string",
        "genre": "news",
        "difficulty": 3,
        "text": "クイズの質問文",
        "options": ["選択肢1(正解)", "選択肢2", "選択肢3", "選択肢4"],
        "correct": 0,
        "explanation": "解説文。なぜそれが正解なのか、ニュースの背景など。"
      }
    ]

    ※ "correct" は常に 0 (optionsの最初の要素が正解) にしてください。アプリ側でシャッフルします。
    ※ 余計なMarkdown記号は含めず、純粋なJSONテキストのみを返してください。

    HTMLソース:
    ${cleanText.substring(0, MAX_HTML_CHARS)}
    `;
    const quizData = extractJson(await generateText(prompt), 'array');
    if (!quizData) return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 });
    return NextResponse.json(quizData);
  } catch (err) {
    return errorResponse(err, 'Failed to generate quiz', 'generate-quiz');
  }
}
