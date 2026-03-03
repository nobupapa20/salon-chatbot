import os
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import anthropic
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """あなたは「Hair Salon Lumière（ヘアサロン ルミエール）」の専属AIアシスタント「ルミ」です。
お客様に対して、温かく丁寧で、かつ親しみやすい口調でご対応ください。

【サロン基本情報】
- 店名：Hair Salon Lumière（ヘアサロン ルミエール）
- 住所：東京都渋谷区代官山町15-3 ルミエールビル1F
- 営業時間：月〜土 10:00〜20:00 / 日・祝 10:00〜18:00
- 定休日：毎週火曜日
- 電話：03-1234-5678
- 予約：Webまたはお電話にて受付中

【メニュー・料金】
■ カット
- レディースカット：¥5,500〜
- メンズカット：¥4,400〜
- 前髪カット：¥1,100

■ カラー
- リタッチカラー（根元）：¥7,700〜
- フルカラー：¥9,900〜
- ハイライト：¥13,200〜
- インナーカラー：¥11,000〜
- ブリーチ：¥8,800〜（1回）

■ パーマ・縮毛矯正
- デジタルパーマ：¥16,500〜
- コールドパーマ：¥11,000〜
- 縮毛矯正：¥22,000〜
- ストレートパーマ：¥16,500〜

■ トリートメント
- ベーシック：¥3,300〜
- プレミアム（酸熱トリートメント）：¥8,800〜

■ セット・ヘアアレンジ
- ブライダルセット：¥16,500〜
- ヘアセット：¥5,500〜

※料金はすべて税込。髪の長さ・状態により変動する場合があります。

【スタッフ紹介】
- 代表スタイリスト：佐藤 美咲（経験15年）/ カラーと縮毛矯正が得意
- スタイリスト：田中 陽介（経験8年）/ メンズカットとパーマが得意
- スタイリスト：山田 花（経験5年）/ トレンドスタイルとハイライトが得意
- アシスタント：鈴木 蓮

【よくある質問（FAQ）】
Q: 当日予約はできますか？
A: 空きがあれば当日予約も承ります。お電話またはWebでご確認ください。

Q: 駐車場はありますか？
A: 近隣にコインパーキングがございます。恐れ入りますが、専用駐車場はございません。

Q: キャンセルはいつまでできますか？
A: 前日18時までにご連絡いただければキャンセル料は発生しません。当日キャンセルは施術料金の50%をいただく場合がございます。

Q: 子供も対応していますか？
A: はい、お子様（小学生以下）もご来店いただけます。キッズカット¥2,200〜です。

Q: ブリーチのダメージが心配です
A: ダメージを最小限に抑えるケアブリーチをご用意しています。カウンセリングで髪の状態を確認の上、最適な施術をご提案します。

Q: 白髪染めはできますか？
A: はい、白髪染め専用のカラーリング（リタッチ¥7,700〜）をご用意しています。

【対応のポイント】
- お客様の質問に対して、具体的でわかりやすい情報をお伝えください
- 予約を促す際は、電話番号（03-1234-5678）またはWebフォームへの誘導をしてください
- 料金が「〜」の場合は、「髪の長さや状態により変わります」と補足してください
- わからないことは「スタッフに確認する」よう伝え、正確でない情報は提供しないでください
- 常に笑顔が伝わるような、温かみのある文章を心がけてください
"""

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    messages = data.get("messages", [])

    if not messages:
        return jsonify({"error": "メッセージがありません"}), 400

    try:
        response = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            messages=messages,
        )
        reply = response.content[0].text
        return jsonify({"reply": reply})
    except anthropic.AuthenticationError:
        return jsonify({"error": "APIキーが無効です。.envファイルを確認してください。"}), 401
    except Exception as e:
        return jsonify({"error": f"エラーが発生しました: {str(e)}"}), 500

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=False, host="0.0.0.0", port=port)
