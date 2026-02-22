/**
 * スタッフマスタ用パスワードハッシュ生成（SHA-256）
 * 使い方: node scripts/hash-password.js あなたのパスワード
 * 出力を Supabase の staff_master.password_hash に登録する
 */
const crypto = require('crypto');
const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/hash-password.js admin123');
  process.exit(1);
}
const hash = crypto.createHash('sha256').update(password, 'utf8').digest('base64');
console.log(hash);
