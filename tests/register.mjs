// テスト用：@/ エイリアスと拡張子なしの .ts インポートを Node で解決する
import { register } from "node:module";
register("./resolve-hook.mjs", import.meta.url);
