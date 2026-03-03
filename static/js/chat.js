const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const quickReplies = document.getElementById('quickReplies');

// メッセージ履歴（APIに送る形式）
const messageHistory = [];

// 現在時刻フォーマット
function getTime() {
  return new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
}

// ウェルカムメッセージの時刻
document.getElementById('welcomeTime').textContent = getTime();

// テキストエリア自動リサイズ
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

// Enterキー送信（Shift+Enterで改行）
function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

// クイックリプライ
function sendQuick(text) {
  userInput.value = text;
  quickReplies.style.display = 'none';
  sendMessage();
}

// ユーザーメッセージを画面に追加
function appendUserMessage(text) {
  const row = document.createElement('div');
  row.className = 'message-row user';
  row.innerHTML = `
    <div class="avatar user-avatar">あ</div>
    <div class="bubble-wrapper">
      <div class="bubble user-bubble">${escapeHtml(text)}</div>
      <div class="bubble-time">${getTime()}</div>
    </div>
  `;
  chatContainer.appendChild(row);
  scrollToBottom();
}

// ボットメッセージを画面に追加
function appendBotMessage(text) {
  const row = document.createElement('div');
  row.className = 'message-row bot';
  row.innerHTML = `
    <div class="avatar bot-avatar">ル</div>
    <div class="bubble-wrapper">
      <div class="bubble bot-bubble">${formatBotText(text)}</div>
      <div class="bubble-time">${getTime()}</div>
    </div>
  `;
  chatContainer.appendChild(row);
  scrollToBottom();
}

// エラーメッセージを表示
function appendErrorMessage(text) {
  const row = document.createElement('div');
  row.className = 'message-row bot';
  row.innerHTML = `
    <div class="avatar bot-avatar">ル</div>
    <div class="bubble-wrapper">
      <div class="error-bubble">⚠️ ${escapeHtml(text)}</div>
    </div>
  `;
  chatContainer.appendChild(row);
  scrollToBottom();
}

// タイピングインジケーター
function showTyping() {
  const row = document.createElement('div');
  row.className = 'message-row bot';
  row.id = 'typingRow';
  row.innerHTML = `
    <div class="avatar bot-avatar">ル</div>
    <div class="bubble-wrapper">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  chatContainer.appendChild(row);
  scrollToBottom();
}

function hideTyping() {
  const row = document.getElementById('typingRow');
  if (row) row.remove();
}

// ボットテキストのフォーマット（改行を<p>タグに）
function formatBotText(text) {
  return text
    .split('\n\n')
    .map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

// XSS対策
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// 最下部スクロール
function scrollToBottom() {
  setTimeout(() => {
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }, 50);
}

// メイン送信処理
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text || sendBtn.disabled) return;

  // クイックリプライを非表示
  if (quickReplies) quickReplies.style.display = 'none';

  // UI更新
  userInput.value = '';
  userInput.style.height = 'auto';
  sendBtn.disabled = true;
  appendUserMessage(text);

  // メッセージ履歴に追加
  messageHistory.push({ role: 'user', content: text });

  // タイピング表示
  showTyping();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: messageHistory }),
    });

    const data = await response.json();
    hideTyping();

    if (data.error) {
      appendErrorMessage(data.error);
      messageHistory.pop(); // エラー時は履歴から削除
    } else {
      appendBotMessage(data.reply);
      messageHistory.push({ role: 'assistant', content: data.reply });
    }
  } catch (err) {
    hideTyping();
    appendErrorMessage('サーバーに接続できませんでした。しばらく経ってから再度お試しください。');
    messageHistory.pop();
  }

  sendBtn.disabled = false;
  userInput.focus();
}

// フォーカス
userInput.focus();
