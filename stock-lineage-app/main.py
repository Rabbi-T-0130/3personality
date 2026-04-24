#!/usr/bin/env python3
from __future__ import annotations

import json
import os
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Iterable
from zoneinfo import ZoneInfo

from flask import Flask, jsonify, render_template, request
import pandas as pd
import yfinance as yf


DEFAULT_MIN_CHANGE = 3.0

DEFAULT_SYMBOLS = [
    # ▼親銘柄
    "4004.T",  # レゾナック（半導体材料関連）
    "3778.T",  # さくらインターネット（AIクラウド・データセンター関連）
    "5016.T",  # JX金属（非鉄金属・資源関連）
    "6323.T",  # ローツェ（半導体搬送装置関連）
    "8035.T",  # 東京エレクトロン（半導体関連）
    "5803.T",  # フジクラ（電線・AIインフラ関連）
    "6758.T",  # ソニーグループ（ゲーム・エンタメ関連）
    "6857.T",  # アドバンテスト（半導体検査装置関連）
    "7203.T",  # トヨタ自動車（自動車関連）
    "6501.T",  # 日立製作所（インフラ・DX関連）
    "6702.T",  # 富士通（AI・DX関連）
    "7011.T",  # 三菱重工業（防衛・重工関連）
    "9984.T",  # ソフトバンクグループ（通信・投資関連）
    # ▼子銘柄
    "4063.T",  # 信越化学工業
    "4188.T",  # 三菱ケミカルグループ
    "6988.T",  # 日東電工
    "5713.T",  # 住友金属鉱山
    "5711.T",  # 三菱マテリアル
    "5801.T",  # 古河電気工業
    "6920.T",  # レーザーテック
    "7735.T",  # SCREENホールディングス
    "5802.T",  # 住友電気工業
    "6834.T",  # 精工技研
    "7974.T",  # 任天堂
    "7832.T",  # バンダイナムコホールディングス
    "6902.T",  # デンソー
    "7267.T",  # ホンダ
    "7270.T",  # SUBARU
    "6701.T",  # NEC
    "6503.T",  # 三菱電機
    "7012.T",  # 川崎重工業
    "7013.T",  # IHI
    "9434.T",  # ソフトバンク
    "4689.T",  # LINEヤフー
]

PARENT_CHILD_RELATIONS = {
    "4004.T": {
        "label": "半導体材料関連",
        "children": ["4063.T", "4188.T", "6988.T"],
    },
    "3778.T": {
        "label": "AIクラウド・データセンター関連",
        "children": ["9434.T", "6501.T", "6702.T"],
    },
    "5016.T": {
        "label": "非鉄金属・資源関連",
        "children": ["5713.T", "5711.T", "5801.T"],
    },
    "6323.T": {
        "label": "半導体搬送装置関連",
        "children": ["6857.T", "6920.T", "7735.T"],
    },
    "8035.T": {
        "label": "半導体関連",
        "children": ["6857.T", "6920.T", "7735.T"],
    },
    "5803.T": {
        "label": "電線・AIインフラ関連",
        "children": ["5801.T", "5802.T", "6834.T"],
    },
    "6758.T": {
        "label": "ゲーム・エンタメ関連",
        "children": ["7974.T", "7832.T"],
    },
    "6857.T": {
        "label": "半導体検査装置関連",
        "children": ["8035.T", "6920.T", "7735.T"],
    },
    "7203.T": {
        "label": "自動車関連",
        "children": ["6902.T", "7267.T", "7270.T"],
    },
    "6501.T": {
        "label": "インフラ・DX関連",
        "children": ["6701.T", "6503.T", "7011.T"],
    },
    "6702.T": {
        "label": "AI・DX関連",
        "children": ["6501.T", "6701.T", "3778.T"],
    },
    "7011.T": {
        "label": "防衛・重工関連",
        "children": ["7012.T", "7013.T", "6501.T"],
    },
    "9984.T": {
        "label": "通信・投資関連",
        "children": ["9434.T", "4689.T"],
    },
}

BASE_DIR = Path(__file__).resolve().parent
COMPANY_NAMES_PATH = BASE_DIR / "company_names.json"
COMPANY_NAMES = {
    "4004.T": "レゾナック",
    "4063.T": "信越化学工業",
    "4689.T": "LINEヤフー",
    "5016.T": "JX金属",
    "5585.T": "パワーエックス",
    "5711.T": "三菱マテリアル",
    "5713.T": "住友金属鉱山",
    "5801.T": "古河電気工業",
    "5802.T": "住友電気工業",
    "5803.T": "フジクラ",
    "6323.T": "ローツェ",
    "6501.T": "日立製作所",
    "6503.T": "三菱電機",
    "6701.T": "NEC",
    "6702.T": "富士通",
    "6758.T": "ソニーグループ",
    "6834.T": "精工技研",
    "6857.T": "アドバンテスト",
    "6902.T": "デンソー",
    "6920.T": "レーザーテック",
    "6988.T": "日東電工",
    "7011.T": "三菱重工業",
    "7012.T": "川崎重工業",
    "7013.T": "IHI",
    "7203.T": "トヨタ自動車",
    "7267.T": "ホンダ",
    "7270.T": "SUBARU",
    "3778.T": "さくらインターネット",
    "7735.T": "SCREENホールディングス",
    "7832.T": "バンダイナムコホールディングス",
    "7974.T": "任天堂",
    "8035.T": "東京エレクトロン",
    "9434.T": "ソフトバンク",
    "9984.T": "ソフトバンクグループ",
}
FETCHED_COMPANY_NAMES: dict[str, str] = {}


@dataclass
class StockMove:
    symbol: str
    name: str
    close: float
    previous_close: float
    change: float
    change_percent: float


app = Flask(__name__)
JST = ZoneInfo("Asia/Tokyo")


def fetch_stock_moves(symbols: Iterable[str]) -> list[StockMove]:
    rows: list[StockMove] = []
    symbol_list = list(symbols)

    try:
        downloaded = yf.download(
            tickers=symbol_list,
            period="5d",
            interval="1d",
            group_by="ticker",
            auto_adjust=False,
            progress=False,
            threads=True,
        )
    except Exception as exc:
        print(f"株価データの一括取得に失敗しました: {exc}")
        return rows

    if downloaded.empty:
        print("株価データを取得できませんでした")
        return rows

    for symbol in symbol_list:
        close_series = extract_close_series(downloaded, symbol)
        close_series = close_series.dropna()

        if len(close_series.index) < 2:
            print(f"{symbol}: 終値データが不足しているためスキップ")
            continue

        previous_close = float(close_series.iloc[-2])
        last_price = float(close_series.iloc[-1])

        if previous_close == 0:
            print(f"{symbol}: 前日終値が 0 のためスキップしました")
            continue

        change = last_price - previous_close
        change_percent = (change / previous_close) * 100

        print(
            f"{symbol}: 前日終値={previous_close:.2f}, "
            f"現在値={last_price:.2f}, 上昇率={change_percent:.2f}%"
        )

        rows.append(
            StockMove(
                symbol=symbol,
                name=symbol,
                close=last_price,
                previous_close=previous_close,
                change=change,
                change_percent=change_percent,
            )
        )

    rows.sort(key=lambda item: item.change_percent, reverse=True)
    return rows


def fetch_chart_data(symbol: str) -> dict[str, object]:
    try:
        history = yf.Ticker(symbol).history(period="3mo", interval="1d", auto_adjust=False)
    except Exception as exc:
        return {
            "symbol": symbol,
            "display_name": format_symbol(symbol),
            "labels": [],
            "prices": [],
            "error": f"チャートデータの取得に失敗しました: {exc}",
        }

    if history.empty or "Close" not in history.columns:
        return {
            "symbol": symbol,
            "display_name": format_symbol(symbol),
            "labels": [],
            "prices": [],
            "error": "チャートデータを取得できませんでした",
        }

    close_series = history["Close"].dropna()
    labels = [index.strftime("%Y-%m-%d") for index in close_series.index]
    prices = [round(float(price), 2) for price in close_series.tolist()]

    return {
        "symbol": symbol,
        "display_name": format_symbol(symbol),
        "labels": labels,
        "prices": prices,
        "error": None,
    }


def fetch_gainers(symbols: Iterable[str], min_change: float) -> list[StockMove]:
    all_moves = fetch_stock_moves(symbols)
    return [move for move in all_moves if move.change_percent >= min_change]


def collect_all_symbols() -> list[str]:
    symbols = set(DEFAULT_SYMBOLS)
    symbols.update(PARENT_CHILD_RELATIONS.keys())
    for relation in PARENT_CHILD_RELATIONS.values():
        symbols.update(relation["children"])
    return sorted(symbols)


def load_company_names() -> dict[str, str]:
    if not COMPANY_NAMES_PATH.exists():
        return {}

    try:
        with COMPANY_NAMES_PATH.open("r", encoding="utf-8") as file:
            data = json.load(file)
    except (OSError, json.JSONDecodeError):
        return {}

    if not isinstance(data, dict):
        return {}

    return {str(symbol): str(name) for symbol, name in data.items()}


def save_company_names(company_names: dict[str, str]) -> None:
    with COMPANY_NAMES_PATH.open("w", encoding="utf-8") as file:
        json.dump(company_names, file, ensure_ascii=False, indent=2, sort_keys=True)


def fetch_company_name(symbol: str) -> str:
    try:
        info = yf.Ticker(symbol).info
    except Exception:
        return symbol

    short_name = info.get("shortName")
    if isinstance(short_name, str) and short_name.strip():
        return short_name.strip()
    return symbol


def ensure_company_names() -> dict[str, str]:
    company_names = load_company_names()
    merged_company_names = dict(company_names)
    merged_company_names.update(COMPANY_NAMES)
    missing_symbols = [
        symbol for symbol in collect_all_symbols() if symbol not in merged_company_names
    ]

    for symbol in missing_symbols:
        merged_company_names[symbol] = fetch_company_name(symbol)

    if missing_symbols or not COMPANY_NAMES_PATH.exists():
        save_company_names(merged_company_names)

    return merged_company_names


def extract_close_series(downloaded: pd.DataFrame, symbol: str) -> pd.Series:
    if isinstance(downloaded.columns, pd.MultiIndex):
        if symbol in downloaded.columns.get_level_values(0):
            symbol_frame = downloaded[symbol]
            if "Close" in symbol_frame.columns:
                return symbol_frame["Close"]

        if "Close" in downloaded.columns.get_level_values(0):
            close_frame = downloaded["Close"]
            if isinstance(close_frame, pd.DataFrame) and symbol in close_frame.columns:
                return close_frame[symbol]

    if "Close" in downloaded.columns:
        close_data = downloaded["Close"]
        if isinstance(close_data, pd.Series):
            return close_data
        if symbol in close_data.columns:
            return close_data[symbol]

    return pd.Series(dtype="float64")


def to_dataframe(moves: list[StockMove]) -> pd.DataFrame:
    return pd.DataFrame(
        [
            {
                "symbol": move.symbol,
                "name": move.name,
                "close": round(move.close, 2),
                "previous_close": round(move.previous_close, 2),
                "change": round(move.change, 2),
                "change_percent": round(move.change_percent, 2),
            }
            for move in moves
        ]
    )


def format_symbol(symbol: str) -> str:
    fetched_name = FETCHED_COMPANY_NAMES.get(symbol, symbol)
    company_name = COMPANY_NAMES.get(symbol, fetched_name)
    if company_name and company_name != symbol:
        return f"{symbol}（{company_name}）"
    return symbol


def build_lineage_output(parent_moves: list[StockMove], min_change: float) -> list[str]:
    lines: list[str] = []
    parent_rankings = [
        move for move in parent_moves if move.symbol in PARENT_CHILD_RELATIONS
    ]

    lines.append("親銘柄ランキング")

    for index, parent_move in enumerate(parent_rankings, start=1):
        parent_symbol = parent_move.symbol
        relation = PARENT_CHILD_RELATIONS[parent_symbol]

        label = relation["label"]
        children = relation["children"]

        lines.append(
            f"{index}. {label}: 親銘柄（{format_symbol(parent_move.symbol)}・{parent_move.change_percent:.2f}%）"
        )
        if parent_move.change_percent >= min_change:
            for child_symbol in children:
                lines.append(f"   └ 子銘柄（{format_symbol(child_symbol)}）")

    return lines


def build_lineage_view_models(
    parent_moves: list[StockMove], min_change: float
) -> list[dict[str, object]]:
    view_models: list[dict[str, object]] = []
    parent_symbols = set(PARENT_CHILD_RELATIONS.keys())
    parent_rankings = [
        move for move in parent_moves if move.symbol in PARENT_CHILD_RELATIONS
    ]

    for index, parent_move in enumerate(parent_rankings, start=1):
        relation = PARENT_CHILD_RELATIONS[parent_move.symbol]
        children = []

        if parent_move.change_percent >= min_change:
            children = [
                {
                    "symbol": child_symbol,
                    "display_name": format_symbol(child_symbol),
                }
                for child_symbol in relation["children"]
                if child_symbol != parent_move.symbol and child_symbol not in parent_symbols
            ]

        view_models.append(
            {
                "rank": index,
                "label": relation["label"],
                "symbol": parent_move.symbol,
                "display_name": format_symbol(parent_move.symbol),
                "change_percent": round(parent_move.change_percent, 2),
                "is_positive": parent_move.change_percent >= 0,
                "children": children,
            }
        )

    return view_models


def parse_min_change(value: str | None) -> float:
    if value is None or value == "":
        return DEFAULT_MIN_CHANGE

    try:
        return float(value)
    except ValueError:
        return DEFAULT_MIN_CHANGE


def format_updated_at(dt: datetime) -> str:
    return dt.astimezone(JST).strftime("%Y年%m月%d日 %H:%M:%S")


@app.route("/")
def index() -> str:
    global FETCHED_COMPANY_NAMES

    min_change = parse_min_change(request.args.get("min_change"))
    FETCHED_COMPANY_NAMES = ensure_company_names()
    parent_symbols = list(PARENT_CHILD_RELATIONS.keys())
    parent_moves = fetch_stock_moves(parent_symbols)
    ranking_items = build_lineage_view_models(parent_moves, min_change)
    updated_at = format_updated_at(datetime.now(JST))
    highlighted_count = sum(1 for item in ranking_items if item["children"])
    info_message = None

    if ranking_items and highlighted_count == 0:
        info_message = (
            f"現在、上昇率が {min_change:.1f}% 以上の親銘柄はありません。"
            " 親銘柄ランキングのみ表示しています。"
        )

    return render_template(
        "index.html",
        title="Related Stock Visualizer",
        subtitle="関連銘柄可視化ツール",
        ranking_items=ranking_items,
        min_change=min_change,
        current_min_change=min_change,
        updated_at=updated_at,
        info_message=info_message,
    )


@app.route("/chart/<symbol>")
def chart(symbol: str):
    FETCHED_COMPANY_NAMES.update(ensure_company_names())
    return jsonify(fetch_chart_data(symbol))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)
