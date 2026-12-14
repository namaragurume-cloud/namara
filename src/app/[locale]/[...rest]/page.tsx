import { notFound } from "next/navigation";

/** 未定義のパスをロケール付きの 404 ページに表示する */
export default function CatchAll() {
  notFound();
}
