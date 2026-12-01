# third-app（本棚管理アプリ）

iPhone 向けの本・マンガ管理 Web アプリ（PWA）。ビルド不要の静的サイトで、GitHub Pages で公開している。

## ブランチと反映のルール

- 作業用ブランチで変更・コミットしたら、**同じ内容を `main` にも反映してプッシュする**（利用者の常時許可あり）。
  - `main` が作業ブランチの祖先なら fast-forward で `git push origin HEAD:main`。
  - そうでない場合は強制プッシュせず、マージしてから反映する。衝突したら利用者に確認する。
- 反映後は `git log origin/main -1` で反映できたことを確認する。

## 構成

- `index.html` / `style.css` / `app.js`：アプリ本体（素の JavaScript、ビルド不要）
- `sw.js`：オフライン用キャッシュ。**アプリのファイルを変更したら `CACHE` のバージョン（`hondana-vN`）を上げる**
- `vendor/`：同梱ライブラリ（ZXing、Tesseract.js、Anthropic SDK のブラウザ用バンドル）
- データは利用者の端末の localStorage（`hondana.v1`）にだけ保存される。既存データの形を変えるときは `app.js` の `runMigrations()` に一度きりの移行処理を追加する

## 注意

- 利用者の蔵書データ（Excel など）はリポジトリ（公開）にコミットしない
- 画面の文言は日本語。配色は白と赤の明るいデザイン（ダークモードでも明るいまま）
