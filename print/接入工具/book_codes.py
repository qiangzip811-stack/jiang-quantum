# -*- coding: utf-8 -*-
"""生成随书登记表，离线检查已核校的正式入口，在新目录中导出 SVG。"""
from __future__ import annotations

import argparse
import csv
import importlib.util
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
# 随课包可放在 print/ 或 print/ 的一个子目录。开发时直接复用原库。
if HERE.name == "接入工具" and HERE.parent.name == "纸本":
    TABLE = HERE.parents[2] / "课堂实验室" / "print" / "book.csv"
    QR_LIB = HERE.parents[1] / "课堂连线" / "backend" / "qrcodegen.py"
else:
    PRINT = HERE if (HERE / "book.csv").is_file() else HERE.parent
    TABLE = PRINT / "book.csv"
    QR_LIB = PRINT.parent / "room" / "qrcodegen.py"

IDS = tuple(f"书{n:02}" for n in range(1, 12))
FIXED = ("插页编号", "题号", "标题", "实验", "片号", "包内相对入口")
COLUMNS = FIXED + ("纸书页码", "正式链接", "修订标记", "核校状态", "核校备注")
RESULT = COLUMNS + ("矢量文件", "码面模块数", "含白边模块数", "印样实扫记录")
RESERVED = ("localhost", "local", "internal", "invalid", "test", "example",
            "example.org", "example.net", "example.com", "localdomain", "lan")


def read_rows(path, *, master=False):
    with path.open("r", encoding="utf-8-sig", newline="") as fp:
        reader = csv.DictReader(fp, strict=True)
        names = reader.fieldnames or []
        if len(set(names)) != len(names) or not set(FIXED).issubset(names):
            raise ValueError(f"{path.name} 表头缺列或有重名列。请使用本版对照表。")
        if not master and set(names) != set(COLUMNS):
            raise ValueError("登记表列名不符。请按空表列名保存，勿导入出码后的维护表。")
        out = {}
        for row in reader:
            if None in row or None in row.values():
                raise ValueError(f"{path.name} 第 {reader.line_num} 行列数不符。")
            code = row["插页编号"]
            if code not in IDS or code in out:
                raise ValueError(f"{path.name} 第 {reader.line_num} 行编号重复或不在书01至书11内。")
            if any(not row[k].strip() for k in FIXED):
                raise ValueError(f"{code} 的既有定位信息不完整。")
            out[code] = {key: row[key] for key in (FIXED if master else COLUMNS)}
        missing = [name for name in IDS if name not in out]
        if missing:
            raise ValueError("登记行缺失 " + "、".join(missing))
        return {code: out[code] for code in IDS}


def write_csv(path, fields, rows):
    with path.open("x", encoding="utf-8-sig", newline="") as fp:
        writer = csv.DictWriter(fp, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def revision(value):
    if not value or not value.strip() or value != value.strip() or any(ord(c) < 32 for c in value):
        raise ValueError("修订标记必须是非空的单行文字，首尾不留空格。")
    if value[0] in "=+-@":
        raise ValueError("修订标记请用纯文字，不以公式符号开头。")
    return value


def make_register(path, rev=None):
    if path.suffix.lower() != ".csv":
        raise ValueError("请指定一个新的 .csv 登记表。")
    master = read_rows(TABLE, master=True)
    if rev is not None:
        for row in master.values():
            row["修订标记"] = revision(rev)
    write_csv(path, COLUMNS, master.values())


def checked_url(raw):
    """保留扫码原文。只在比较重复目的地时规范主机、默认端口和等价转义。"""
    if not raw:
        raise ValueError("正式链接为空")
    if any(c.isspace() or unicodedata.category(c).startswith("C") or c in '\\<>"{}|^\x60' for c in raw):
        raise ValueError("链接有空白、控制字符或未编码的特殊字符")
    if re.search(r"%(?![0-9a-fA-F]{2})|%(?:0[0-9a-fA-F]|1[0-9a-fA-F]|7[fF])", raw):
        raise ValueError("链接有错误转义或控制字符")
    try:
        u = urlsplit(raw)
        host = (u.hostname or "").encode("idna").decode("ascii").lower().removesuffix(".")
        port = u.port
    except (UnicodeError, ValueError):
        raise ValueError("主机名或端口格式不正确") from None
    if u.scheme != "https" or not host or "@" in u.netloc or u.netloc.endswith(":") or port == 0:
        raise ValueError("请填完整的 HTTPS 地址，勿带用户名、密码或空端口")
    labels = host.split(".")
    if (len(labels) < 2 or len(host) > 253 or not re.match(r"[a-z]", labels[-1])
            or not all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", s) for s in labels)
            or any(host == end or host.endswith("." + end) for end in RESERVED)):
        raise ValueError("请使用维护方的正式域名，勿用本机地址、IP 或示例域名")
    if (unquote(u.path).lower().endswith("/room/join.html")
            or re.search(r"(?:^|[?&#;])(?:access_token|token|sessionid|x-amz-signature|x-amz-credential|signature|expires)=",
                         unquote(u.query + "#" + u.fragment), flags=re.I)):
        raise ValueError("疑似临时签名、会话或投票地址，请核实长期入口")
    def comparison_key(s):
        def norm(m):
            char = chr(int(m.group(0)[1:], 16))
            return char if re.fullmatch(r"[A-Za-z0-9._~-]", char) else m.group(0).upper()
        return re.sub(r"%[0-9a-fA-F]{2}", norm, quote(s, safe="/:?@-._~!$&'()*+,;=%"))
    path = comparison_key(u.path or "/")
    if any(part in {".", ".."} for part in path.split("/")):
        raise ValueError("请用不含点路径段的最终地址")
    return host, port or 443, path, comparison_key(u.query), comparison_key(u.fragment)


def qr_source():
    if not QR_LIB.is_file():
        raise ValueError("缺少随包的 room/qrcodegen.py，请保留完整课包。")
    spec = importlib.util.spec_from_file_location("_book_qr", QR_LIB)
    qr = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(qr)
    return qr


def render(qr, url):
    data = [qr.QrSegment.make_bytes(url.encode("utf-8"))]
    if not url.isascii():
        data.insert(0, qr.QrSegment.make_eci(26))
    try:
        q = qr.QrCode.encode_segments(data, qr.QrCode.Ecc.MEDIUM, boostecl=False)
    except qr.DataTooLongError:
        raise ValueError("超出本工具所用二维码的编码容量，请向维护方索取更短的长期地址") from None
    n = q.get_size()
    edge = n + 8
    runs = []
    for y in range(n):
        left = None
        for x in range(n + 1):
            dark = x < n and q.get_module(x, y)
            if dark and left is None:
                left = x
            if not dark and left is not None:
                runs.append(f"M{left + 4} {y + 4}h{x-left}v1h-{x-left}z")
                left = None
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="28mm" height="28mm" '
           f'viewBox="0 0 {edge} {edge}" shape-rendering="crispEdges">'
           f'<rect fill="white" width="{edge}" height="{edge}"/>'
           f'<path fill="black" d="{"".join(runs)}"/></svg>\n')
    return n, svg


def prepare(path, rev):
    wanted = revision(rev)
    master = read_rows(TABLE, master=True)
    entered = read_rows(path)
    urls, errors = {}, []
    for code, row in entered.items():
        issues = []
        if any(row[k] != master[code][k] for k in FIXED):
            issues.append("定位列已改动，请与本版 book.csv 核对")
        if not row["纸书页码"].strip():
            issues.append("缺纸书页码")
        if row["修订标记"] != wanted:
            issues.append("修订标记与 --rev 不符")
        if row["核校状态"] != "已核校":
            issues.append("核校状态须为“已核校”")
        if any(row[k].lstrip().startswith(("=", "+", "-", "@")) for k in ("纸书页码","核校备注")):
            issues.append("页码与备注请用纯文字，不以公式符号开头")
        try:
            key = checked_url(row["正式链接"])
            if key in urls:
                issues.append(f"入口与{urls[key]}重复，请逐一确认落点")
            else:
                urls[key] = code
        except ValueError as exc:
            issues.append(str(exc))
        if issues:
            errors.append(code + "  " + "，".join(issues))
    if errors:
        raise ValueError("\n".join(errors))
    qr = qr_source()
    batch = []
    for code, row in entered.items():
        try:
            n, svg = render(qr, row["正式链接"])
        except ValueError as exc:
            raise ValueError(f"{code}  {exc}") from None
        item = dict(row, 矢量文件=code + ".svg", 码面模块数=n, 含白边模块数=n + 8)
        batch.append((item, svg))
    return batch


def export(path, rev, out):
    if out.exists() or out.is_symlink():
        raise ValueError("输出目录已经存在。请另填未使用的新目录名，原目录保持不变。")
    batch = prepare(path, rev)
    out.mkdir(exist_ok=False)
    for row, svg in batch:
        with (out / row["矢量文件"]).open("x", encoding="utf-8", newline="") as fp:
            fp.write(svg)
    write_csv(out / "维护表.csv", RESULT, [row for row, _ in batch])


def main(argv=None):
    parser = argparse.ArgumentParser(description="从随书编号生成登记表，按批次核校并导出纸书链接码。全程离线。")
    cmds = parser.add_subparsers(dest="cmd", required=True)
    for action, helptext in (("init","生成空白登记表"),("check","核对登记表与编码容量，不写文件"),("export","检查后导出到新目录")):
        sub = cmds.add_parser(action, help=helptext, description=helptext)
        sub.add_argument("sheet", type=Path, help="登记表 CSV 文件")
        sub.add_argument("--rev", required=action != "init", help="本批次修订标记")
        if action == "export":
            sub.add_argument("--out", type=Path, required=True, help="明确指定一个尚不存在的目录")
    args = parser.parse_args(argv)
    try:
        if args.cmd == "init":
            make_register(args.sheet, args.rev)
            print("已按本版 11 个插页编号生成登记表。正式链接留空。")
        elif args.cmd == "check":
            prepare(args.sheet, args.rev)
            print("11 行编号、修订标记、登记字段与编码容量通过本机检查。未联网，未核验实际网页。")
        else:
            export(args.sheet, args.rev, args.out)
            print("已生成 11 份 SVG 和维护表。请按实物尺寸逐一试印、扫码并核对内容。")
        return 0
    except (ValueError, csv.Error, OSError) as exc:
        print("未完成。本轮文件请勿用于排版。\n" + str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
