"""工科量子力学本地课堂。Python 3.10+，默认仅回环，关闭即清空。"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import hmac
import importlib.util
import ipaddress
import json
import os
from pathlib import Path
import re
import secrets
import socket
import socketserver
import stat
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote_to_bytes

LOOPBACK = "127.0.0.1"
DEFAULT_PORT = 8765
MAX_PARTICIPANTS = 512
MAX_BODY = 4096
CHUNK = 64 * 1024
PRIVATE_RANGES = tuple(ipaddress.IPv4Network(n) for n in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"))
QID = re.compile(r"[1-7]\.[1-9]\.[1-9]\d?", re.ASCII)
LAB = re.compile(r"[A-Z][1-9]\d?", re.ASCII)
GROUP = r"(?:early|theory|measure|device)"
ENTRY_FILES = frozenset({
    "/room/join.html", "/assets/css/base.css", "/assets/css/classroom.css",
    "/assets/js/join.js", "/assets/mark.svg", "/assets/fonts/book.woff"
})
TEACHER_FILES = frozenset({
    "/classroom.html", "/assets/js/classroom.js", "/assets/js/class-bank.js", "/assets/css/discussion.css", "/assets/js/discussion.js", "/assets/js/discussion-art.js",
    "/trial.html", "/assets/js/trial-format.js", "/assets/js/trial.js", "/assets/css/trial.css"
})
LAB_FILES = frozenset({
    "/assets/css/base.css", "/assets/css/cards.css", "/assets/css/bench.css",
    "/assets/js/core.js", "/assets/js/runtime.js", "/assets/js/bench.js",
    "/assets/fonts/book.woff", "/assets/mark.svg"
})
ROOT_FILES = frozenset("/"+name+".html" for name in (
    "index", "contents", "labs", "videos", "history", "engineering", "resources",
    "teacher", "about", "notebook", "contribute", "showcase", "guide", "routes",
    "boards", "brief", "data", "sources", "trailer", "book", "pocket", "atom", "scale", "maker", "feedback"
))
# 只有明确的公开站点路由可以匹配。运行目录、题库、任意脚本皆不在通配范围内。
PUBLIC_PATHS = tuple(re.compile(p, re.ASCII) for p in (
    r"/chapters/0[1-7]\.html",
    r"/(?:sections|lessons)/[1-7]\.[1-9]\.html",
    r"/topics/[1-7]\.[1-9]\.[1-9]\d?\.html",
    r"/labs/[A-Z][1-9]\d?\.html",
    r"/videos/v[0-9]{2}\.html",
    r"/history/[1-9]\d?\.html",
    r"/evidence/(?:4\.1\.1|4\.2\.3)\.html",
    r"/cases/[A-Za-z0-9][A-Za-z0-9_-]{0,51}\.html",
    r"/boards/[a-z]{2,28}\.html",
    r"/assets/figures/[a-z0-9-]{2,60}\.(?:svg|webp)",
    r"/assets/art/c[1-7]\.webp",
    r"/assets/labs/[A-Z][1-9]\d?\.webp",
    r"/assets/posters/v[0-9]{2}\.webp",
    r"/assets/history/[A-Za-z0-9][A-Za-z0-9_-]{0,51}\.svg",
    r"/assets/modules/"+GROUP+r"/(?:common|labs)\.js",
    r"/assets/math/fonts/KaTeX_[A-Za-z0-9_-]{1,64}\.woff2",
    r"/assets/math/katex\.css",
    r"/assets/fonts/OFL\.txt",
    r"/assets/math/LICENSE\.txt",
    r"/media/films/v[0-9]{2}\.mp4",
    r"/media/subtitles/v[0-9]{2}\.srt",
    r"/print/ask-[123]\.jpg", r"/print/marks/[A-Z][0-9]{1,2}\.svg",
    r"/media/extra/[A-Za-z0-9\u3400-\u9fff][A-Za-z0-9_.\-\u3400-\u9fff ()（）·]{0,100}\.(?:mp4|webp|srt)",
    r"/print/[A-Za-z0-9\u3400-\u9fff][A-Za-z0-9_.\-\u3400-\u9fff ()（）·]{0,100}\.(?:pdf|svg|csv|txt|json)",
))
SITE_JS = frozenset("/assets/js/"+n+".js" for n in (
    "core", "runtime", "atom-model", "atom-art", "atom", "scale-model", "scale", "maker", "feedback", "mini-view", "mini-export", "feedback-format", "formula", "find", "entry", "history", "library", "opening-art", "opening", "connections", "downloads",
    "bench", "watch", "notebook", "teacher", "resources", "guide", "boards", "board",
    "engineering", "contribute", "showcase", "routes", "lessons", "cases", "about",
    "brief", "data", "sources", "trailer", "story", "collection", "book", "reading", "record-format", "evidence"
))
SITE_CSS = frozenset("/assets/css/"+n+".css" for n in (
    "base", "bench", "atom", "scale", "maker", "feedback", "mini-view", "cards", "entry", "connections", "history", "library", "watch", "notebook",
    "teacher", "resources", "guide", "boards", "board", "engineering", "contribute",
    "showcase", "routes", "lessons", "cases", "about", "print",
    "brief", "data", "sources", "trailer", "story", "collection", "book", "reading", "reference", "evidence"
))
TYPES = {
    ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8",
    ".js":"text/javascript; charset=utf-8", ".woff":"font/woff", ".woff2":"font/woff2",
    ".webp":"image/webp", ".jpg":"image/jpeg", ".svg":"image/svg+xml", ".mp4":"video/mp4",
    ".srt":"application/x-subrip; charset=utf-8", ".pdf":"application/pdf",
    ".csv":"text/csv; charset=utf-8", ".txt":"text/plain; charset=utf-8",
    ".json":"application/json; charset=utf-8"
}
REPARSE = getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0x400)
RESERVED = re.compile(r"(?i)(?:aux|prn|con|nul|com[0-9]|lpt[0-9])(?:\.|$)")
CSP = (
    "default-src 'self'; connect-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob:; "
    "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; worker-src 'none'"
)


class APIError(Exception):
    def __init__(self, status: int, code: str, message: str):
        super().__init__(message)
        self.status, self.code, self.message = status, code, message


def bad(message="提交格式有误，请检查后重试。"):
    raise APIError(400, "invalid", message)


def denied():
    raise APIError(403, "forbidden", "此请求不符合课堂访问条件。")


def missing():
    raise APIError(404, "not_found", "未找到此课堂资源。")


def stale(message="课堂状态已更新，请刷新本题后再试。"):
    raise APIError(409, "stale", message)


def expired():
    raise APIError(410, "expired", "课堂尚未开启或链接已失效，请使用老师当前展示的二维码。")


def json_bytes(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")


def equal(a, b):
    return isinstance(a,str) and isinstance(b,str) and a.isascii() and b.isascii() and secrets.compare_digest(a,b)


def private_ip(value: str) -> bool:
    try:
        ip = ipaddress.IPv4Address(value)
        return str(ip) == value and any(ip in n for n in PRIVATE_RANGES)
    except (ipaddress.AddressValueError, TypeError, ValueError):
        return False


def authority(host, port):
    return host if port == 80 else f"{host}:{port}"


def unique_fields(pairs):
    obj = {}
    for key, value in pairs:
        if key in obj:
            bad()
        obj[key] = value
    return obj


def parse_body(raw):
    try:
        obj = json.loads(raw.decode("utf-8"), object_pairs_hook=unique_fields, parse_constant=lambda _: bad())
    except (UnicodeError, ValueError, RecursionError):
        bad()
    if not isinstance(obj,dict):
        bad()
    return obj


def safe_file(root: Path, relative: str) -> Path:
    """用于已通过白名单的相对路径。避免 Windows 设备名、链接和目录重解析。"""
    p = root
    try:
        parts = relative.split("/")
        for i, part in enumerate(parts):
            if (not part or part.startswith(".") or part.endswith((" ", ".")) or
                    "\\" in part or ":" in part or RESERVED.match(part)):
                missing()
            p = p / part
            info = p.lstat()
            if stat.S_ISLNK(info.st_mode) or getattr(info, "st_file_attributes", 0) & REPARSE:
                missing()
            expected = stat.S_ISREG if i == len(parts)-1 else stat.S_ISDIR
            if not expected(info.st_mode):
                missing()
        if not p.resolve(strict=True).is_relative_to(root):
            missing()
    except (ValueError, OSError, RuntimeError):
        missing()
    return p


def canonical_route(target: str) -> str:
    raw = target.partition("?")[0]
    if (not raw.startswith("/") or "//" in raw or "#" in target or len(target)>2048 or
            re.search(r"(?i)%(?:2f|5c|25|00|2e)", raw)):
        missing()
    try:
        value = unquote_to_bytes(raw).decode("utf-8")
    except (UnicodeError, ValueError):
        missing()
    if (".." in value or any(ord(c) < 32 or ord(c)==127 or c in "\\%:#?*" for c in value) or
            any(part.startswith(".") or part.endswith((" ", ".")) for part in value.split("/"))):
        missing()
    return "/index.html" if value == "/" else value


def parse_bank(path: Path):
    try:
        if path.stat().st_size > 2_000_000:
            raise ValueError("题库过大。")
        raw = json.loads(path.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError, UnicodeError) as exc:
        raise ValueError("无法读取 room/bank.json，请核对课程包。") from exc
    if not isinstance(raw,list) or not 1 <= len(raw) <= 512:
        raise ValueError("题库需为非空数组。")
    result = {}
    keys = ("id","title","prompt","choices","answer","why","lab","sec","tag")
    for i, elem in enumerate(raw):
        if not isinstance(elem,dict):
            raise ValueError(f"题库第 {i+1} 项格式错误。")
        q = {k:elem.get(k) for k in keys}
        qid = q["id"]
        choices = q["choices"]
        if (not isinstance(qid,str) or not QID.fullmatch(qid) or qid in result or
                q["sec"] != qid.rsplit(".",1)[0] or
                not all(isinstance(q[k],str) and q[k].strip() and len(q[k])<=3000 for k in ("title","prompt","why")) or
                not isinstance(q["tag"],str) or len(q["tag"])>128 or
                not isinstance(q["lab"],str) or (q["lab"] and not LAB.fullmatch(q["lab"])) or
                not isinstance(choices,list) or not 2<=len(choices)<=6 or
                not all(isinstance(x,str) and x.strip() and len(x)<=600 for x in choices) or
                type(q["answer"]) is not int or not 0<=q["answer"]<len(choices)):
            raise ValueError(f"题库第 {i+1} 项字段、编号或选项索引错误。")
        json_bytes(q)
        result[qid] = q
    return result


class CourseFiles:
    """公共目录和各实验实际引用的脚本组。不存在从 URL 直接映射文件夹的入口。"""

    def __init__(self, root: Path):
        self.root = root.resolve(strict=True)
        self.bank = parse_bank(safe_file(self.root,"room/bank.json"))
        # The instructor can select only an entry compiled into this edition.
        # Selecting an entry and granting read access are separate operations.
        self.starts = {"index.html":"七章首页"}
        if (self.root/"room/starts.json").is_file():
            start_file = safe_file(self.root,"room/starts.json")
            if start_file.stat().st_size > 262144:
                raise ValueError("课程入口清单过大。")
            entries=json.loads(start_file.read_text(encoding="utf-8-sig"))
            if not isinstance(entries,dict) or len(entries)>800:
                raise ValueError("课程入口清单格式不符。")
            for name,title in entries.items():
                target,bar,fragment=name.partition("#")
                if (not isinstance(title,str) or not 0<len(title)<=160 or
                        target=="pocket.html" or not target.endswith(".html") or
                        not self.public("/"+target) or
                        (bar and not ((target=="book.html" and re.fullmatch(r"p(0[1-9]|1[01])",fragment)) or (target=="trailer.html" and fragment in ("phase","impact","red","vibration","section","elastic","questions"))))):
                    raise ValueError("课程入口未通过目录检查。")
                self.starts[name]=title
        self.labs = {}
        folder = self.root / "labs"
        info = folder.lstat()
        if not stat.S_ISDIR(info.st_mode) or getattr(info,"st_file_attributes",0) & REPARSE:
            raise ValueError("请使用课程包中的 labs 目录。")
        for page in folder.iterdir():
            if page.suffix != ".html" or not LAB.fullmatch(page.stem):
                continue
            approved = safe_file(self.root,"labs/"+page.name)
            if approved.stat().st_size > 1_000_000:
                raise ValueError("实验页过大，无法确认依赖。")
            src = approved.read_text(encoding="utf-8-sig")
            groups = set(re.findall(r"assets/modules/("+GROUP+r")/(?:common|labs)\.js",src))
            if len(groups)==1:
                self.labs[page.stem] = groups.pop()

    @staticmethod
    def public(route):
        if route.rsplit("/",1)[-1].lower()=="bank.json":
            return False
        return (route in ROOT_FILES or route in SITE_CSS or route in SITE_JS or
                any(pattern.fullmatch(route) for pattern in PUBLIC_PATHS))

    def of_lab(self, route, code):
        if code not in self.labs:
            return False
        base = "/assets/modules/"+self.labs[code]+"/"
        return route in LAB_FILES or route in {
            f"/labs/{code}.html",f"/assets/labs/{code}.webp",
            base+"common.js",base+"labs.js"
        }

    def path(self, route, *, teacher=False, shared_site=False, shared_lab=""):
        granted = (route in ENTRY_FILES or
                   (teacher and route in TEACHER_FILES) or
                   ((teacher or shared_site) and self.public(route)) or
                   (shared_lab and self.of_lab(route,shared_lab)))
        if not granted:
            missing()
        return safe_file(self.root,route[1:])


def load_qr_library():
    path = Path(__file__).resolve().with_name("qrcodegen.py")
    spec = importlib.util.spec_from_file_location("_qm_qrcodegen",path)
    if not spec or not spec.loader:
        raise ValueError("缺少本地二维码模块。")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.QrCode


def qr_svg(qr_class, text):
    qr = qr_class.encode_text(text, qr_class.Ecc.MEDIUM)
    n = qr.get_size()
    side = n+8
    strokes = []
    for y in range(n):
        x = 0
        while x<n:
            if not qr.get_module(x,y):
                x += 1
                continue
            left=x
            while x<n and qr.get_module(x,y):
                x+=1
            count=x-left
            strokes.append(f"M{left+4} {y+4}h{count}v1h-{count}z")
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="加入本次课堂" '
        f'width="{side*8}" height="{side*8}" viewBox="0 0 {side} {side}" shape-rendering="crispEdges">'
        f'<rect width="{side}" height="{side}" fill="#fff"/>'
        f'<path fill="#0c2033" d="{"".join(strokes)}"/></svg>'
    ).encode("utf-8")


class Classroom:
    """每个课堂共用一把锁。初投和复投保留分项总数，只保留当前轮的匿名改票表。"""

    def __init__(self, files: CourseFiles, port: int, lan: str | None, qr_class):
        self.files = files
        self.lan = lan
        self.port = port
        self.qr_class = qr_class
        self.guard = threading.RLock()
        self.teacher_cookie = secrets.token_urlsafe(24)
        self.rev = 0
        self.public_rev = 0
        self._clear()

    def _clear(self):
        self.key = ""
        self.access = ""
        self.qr = None
        self.qr_rev = ""
        self.mode = self.phase = "closed"
        self.turn = ""
        self.lab = ""
        self.entry = "index.html"
        self.item = None
        self.number = 0
        self.counts = []
        self._clear_votes()

    def _clear_votes(self):
        self.votes = {}
        self.stamp_key = secrets.token_bytes(32)

    def _next(self):
        self.turn = secrets.token_urlsafe(12)
        self._clear_votes()

    def _begin(self, mode, phase, item=None, lab="", entry="index.html"):
        if not self.key:
            self.key = secrets.token_urlsafe(18)
            self.qr_rev = secrets.token_hex(6)
        self._next()
        self.access = secrets.token_urlsafe(24)
        self.mode,self.phase = mode,phase
        self.lab = item["lab"] if item else lab
        self.entry = entry
        self.item = item
        self.number = 1 if item else 0
        self.counts = [[0]*len(item["choices"]) for _ in range(2)] if item else []

    def _url(self, host):
        if not self.key:
            return ""
        return "http://"+authority(host,self.port)+"/room/join.html#k="+self.key

    def _lab_href(self):
        if self.mode=="site":
            return "/"+self.entry
        if self.lab in self.files.labs and self.phase in ("shared","locked","published","revealed"):
            return f"/labs/{self.lab}.html"
        return ""

    def _summary(self, *, teacher=False, device=None):
        item = None
        if self.item:
            approved = ("id","title","prompt","choices","lab","sec","tag")
            item = {k:self.item[k] for k in approved}
            if teacher or self.phase=="revealed":
                item.update(answer=self.item["answer"],why=self.item["why"])
        rows = []
        if teacher or self.phase in ("published","revealed"):
            for row in (self.counts if teacher else self.counts[:self.number]):
                rows.append({"n":sum(row),"counts":row.copy()})
        body = {
            "ok":True, "mode":self.mode, "phase":self.phase,
            "round":self.number, "turn":self.turn, "rev":self.rev if teacher else self.public_rev,
            "item":item, "rounds":rows, "lab":self.lab, "href":self._lab_href()
        }
        if self.mode=="site":
            body["title"]=self.files.starts[self.entry]
        if teacher:
            body.update(joinUrl=self._url(self.lan or LOOPBACK),previewUrl=self._url(LOOPBACK),
                        qr=("/api/qr.svg?rev="+self.qr_rev) if self.key else "",lan=bool(self.lan))
        else:
            body["mine"] = self.votes.get(device) if device else None
        return body

    def teacher(self, obj=None):
        with self.guard:
            if obj is not None:
                self._apply(obj)
                self.rev+=1
                self.public_rev+=1
            return self._summary(teacher=True)

    def _apply(self,obj):
        if set(obj)-{"action","id","turn","mode","lab","entry"} or not all(isinstance(v,str) for v in obj.values()):
            bad()
        action = obj.get("action")
        if "entry" in obj and not (action=="share" and obj.get("mode")=="site"):
            bad()
        if "turn" in obj and not equal(obj["turn"],self.turn):
            stale()
        if action == "close":
            self._clear()
            return
        if action == "share":
            mode = obj.get("mode")
            if mode == "lab" and obj.get("lab") in self.files.labs:
                self._begin("lab","shared",lab=obj["lab"])
            elif mode == "site":
                entry=obj.get("entry","index.html")
                if entry not in self.files.starts:
                    bad("请选择本版已有的课堂入口。")
                if "entry" in obj:
                    self.files.path("/"+entry.split("#")[0], shared_site=True)
                self._begin("site","shared",entry=entry)
            else:
                bad("请选用本课已有的实验短码或只读课站。")
            return
        if action in ("select","start"):
            qid = obj.get("id")
            if qid is not None and qid not in self.files.bank:
                bad("题号不在本课题库中。")
            if action == "select":
                if not qid:
                    bad("切题时请带上题号。")
                self._begin("poll","ready",item=self.files.bank[qid])
                return
            if self.mode=="poll" and (qid is None or qid==self.item["id"]):
                if self.phase!="ready":
                    stale("本题已经开始过。需要重做时请重新选择题目。")
                self.phase="open"
                return
            if qid:
                self._begin("poll","open",item=self.files.bank[qid])
                return
            bad("请先选择题目。")
        if action not in ("lock","publish","revote","reveal"):
            bad("没有这项课堂操作。")
        if self.mode!="poll" or ("id" in obj and obj["id"]!=self.item["id"]):
            stale()
        if action=="lock" and self.phase=="open":
            self.phase="locked"
        elif action=="publish" and self.phase=="locked":
            self.phase="published"
        elif action=="revote" and self.number==1 and self.phase in ("locked","published"):
            self._next()
            self.number=2
            self.phase="open"
        elif action=="reveal" and self.phase in ("locked","published"):
            self.phase="revealed"
        else:
            stale("当前阶段不能这样操作，请查看最新课堂状态。")

    def picture(self):
        with self.guard:
            if not self.key:
                expired()
            if self.qr is None:
                self.qr=qr_svg(self.qr_class,self._url(self.lan or LOOPBACK))
            return self.qr

    def _stamp(self,device):
        return hmac.new(self.stamp_key,device.encode("ascii"),hashlib.sha256).hexdigest()

    def _valid_device(self,stamp):
        if not isinstance(stamp,str) or not re.fullmatch(r"[A-Za-z0-9_-]{24}\.[a-f0-9]{64}",stamp):
            return None
        device,mac=stamp.split(".")
        return device if equal(self._stamp(device),mac) else None

    def student(self, key, stamp, access, vote=None):
        """返回 (可见状态, 待设置的浏览器标记, 待设置的静态访问凭据)。"""
        with self.guard:
            if not self.key or not equal(key,self.key):
                expired()
            device = self._valid_device(stamp) if self.mode=="poll" else None
            new_stamp = None
            if vote is not None:
                if set(vote)!={"turn","choice"}:
                    bad()
                if (self.mode!="poll" or self.phase!="open" or not equal(vote["turn"],self.turn)):
                    stale("本轮还未开始、已经收卷或已切换题目。")
                choice=vote["choice"]
                if type(choice) is not int or not 0<=choice<len(self.item["choices"]):
                    bad("请选择题目中的一个选项。")
                if not device:
                    stale("请先读取本轮题目，并允许浏览器使用同源会话 Cookie。")
                old=self.votes.get(device)
                if old!=choice:
                    row=self.counts[self.number-1]
                    if old is None:
                        if len(self.votes)>=MAX_PARTICIPANTS:
                            raise APIError(429,"full","本轮已达课堂人数上限。")
                    else:
                        row[old]-=1
                    self.votes[device]=choice
                    row[choice]+=1
                    self.rev+=1
            elif self.mode=="poll" and not device:
                device=secrets.token_urlsafe(18)
                new_stamp=device+"."+self._stamp(device)
            new_access=None if equal(access,self.access) else self.access
            return self._summary(device=device),new_stamp,new_access

    def grant(self, access):
        """票态决定学生可以打开哪部分静态资源，切题/关闭后旧凭据无效。"""
        with self.guard:
            if not self.key or not self.access or not equal(access,self.access):
                return False,""
            return self.mode=="site", self.lab if self._lab_href() and self.mode!="site" else ""

    def discard(self):
        with self.guard:
            self._clear()


def byte_span(raw: str, size: int):
    """仅支持一段字节范围，返回闭区间。"""
    match = re.fullmatch(r"bytes=(\d{0,18})-(\d{0,18})",raw.strip(),re.ASCII|re.IGNORECASE)
    if not match or size<=0:
        return None
    left,right=match.groups()
    if not left:
        if not right or int(right)==0:
            return None
        return max(0,size-int(right)),size-1
    first=int(left)
    last=min(size-1,int(right)) if right else size-1
    if first>last:
        return None
    return first,last


class RoomHTTP(ThreadingHTTPServer):
    """两个监听各自限流，慢连接不能占用主持一侧全部名额。"""
    daemon_threads=True
    block_on_close=False
    allow_reuse_address=False
    request_queue_size=96

    def __init__(self, address):
        if address[0]!=LOOPBACK and not private_ip(address[0]):
            raise ValueError("只能监听回环或明确选择的一项私网 IPv4。")
        self.slots=threading.BoundedSemaphore(24)
        super().__init__(address,Handler)

    def server_bind(self):
        if os.name=="nt" and hasattr(socket,"SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1)
        # 仅绑定传入的数值地址，绕开 HTTPServer 对主机名的额外查询。
        socketserver.TCPServer.server_bind(self)
        self.server_name,self.server_port=self.server_address

    def process_request(self,request,client_address):
        if not self.slots.acquire(timeout=.12):
            with contextlib.suppress(OSError):
                request.settimeout(.25)
                request.sendall(b"HTTP/1.0 503 Service Unavailable\r\nContent-Length: 0\r\n"
                                b"Retry-After: 1\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n")
            self.shutdown_request(request)
            return
        try:
            super().process_request(request,client_address)
        except BaseException:
            self.slots.release()
            raise

    def process_request_thread(self,request,client_address):
        try:
            super().process_request_thread(request,client_address)
        finally:
            self.slots.release()

    def handle_error(self,request,client_address):
        # 服务不保存请求地址、路径、浏览器信息或错误回溯。
        pass


class Handler(BaseHTTPRequestHandler):
    protocol_version="HTTP/1.0"
    timeout=7.0

    def log_message(self,fmt,*args):
        pass

    def send_error(self,code,message=None,explain=None):
        status=405 if code==501 else code
        self.close_connection=True
        with contextlib.suppress(OSError):
            self._json(status,{"ok":False,"code":"http","error":"不支持的请求方法或格式。"})

    def _headers(self,status,mime,length,extra=()):
        self.sent=True
        self.send_response_only(status)
        self.send_header("Date",self.date_time_string())
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(length))
        self.send_header("Cache-Control","no-store, private")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy",CSP)
        self.send_header("Cross-Origin-Resource-Policy","same-origin")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Connection","close")
        for key,value in extra:
            self.send_header(key,value)
        self.end_headers()

    def _bytes(self,status,mime,payload,extra=()):
        self._headers(status,mime,len(payload),extra)
        if getattr(self,"command","")!="HEAD":
            self.wfile.write(payload)

    def _json(self,status,value,extra=()):
        self._bytes(status,"application/json; charset=utf-8",json_bytes(value),extra)

    def _header(self,key,default=""):
        fields=self.headers.get_all(key,[])
        if len(fields)>1:
            bad()
        return fields[0].strip() if fields else default

    def _cookie_name(self,role):
        return f"qm_{role}_{self.server.server_port}"

    def _cookie(self,role):
        wanted=self._cookie_name(role)
        found=[]
        for field in self._header("Cookie").split(";"):
            name,sep,value=field.strip().partition("=")
            if sep and name==wanted:
                found.append(value)
        return found[0] if len(found)==1 else ""

    def _set_cookie(self,role,value):
        path="/" if role=="access" else "/api"
        return ("Set-Cookie",f"{self._cookie_name(role)}={value}; HttpOnly; SameSite=Strict; Path={path}")

    def _check_context(self,route):
        address,port=self.server.server_address
        local=address==LOOPBACK
        if local:
            if not ipaddress.IPv4Address(self.client_address[0]).is_loopback:
                denied()
            allowed={authority(LOOPBACK,port),authority("localhost",port)}
        else:
            if not private_ip(self.client_address[0]):
                denied()
            allowed={authority(address,port)}
        host=self._header("Host").lower()
        if host not in allowed:
            denied()
        origin=self._header("Origin",None)
        if self.command=="POST" or origin is not None:
            if origin!="http://"+host:
                denied()
        metadata=self._header("Sec-Fetch-Site",None)
        if route not in ENTRY_FILES and metadata not in (None,"same-origin","none"):
            denied()
        self._header("Cookie")  # 拒绝重复请求头，避免一次无效提交改变状态。
        if self._header("Transfer-Encoding",None) is not None or self._header("Expect",None) is not None:
            bad()
        return local

    def _body(self):
        if not re.fullmatch(r'application/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?',
                            self._header("Content-Type").lower()):
            raise APIError(415,"type","请按 JSON 格式提交。")
        length=self._header("Content-Length")
        if not re.fullmatch(r"[0-9]{1,9}",length):
            bad()
        n=int(length)
        if n>MAX_BODY:
            raise APIError(413,"too_large","本次提交过长。")
        if n<2:
            bad()
        data=self.rfile.read(n)
        if len(data)!=n:
            bad()
        return parse_body(data)

    def _file(self,path):
        ext=path.suffix
        if ext not in TYPES:
            missing()
        with path.open("rb") as source:
            size=os.fstat(source.fileno()).st_size
            status=200
            extra=[]
            start=0
            count=size
            if ext in (".pdf",".mp4"):
                extra.append(("Accept-Ranges","bytes"))
                request_range=self._header("Range",None)
                if request_range is not None:
                    span=byte_span(request_range,size)
                    if span is None:
                        self._headers(416,TYPES[ext],0,extra+[("Content-Range",f"bytes */{size}")])
                        return
                    start,end=span
                    count=end-start+1
                    extra.append(("Content-Range",f"bytes {start}-{end}/{size}"))
                    status=206
            # A self-contained document is handed off as a single download. It is not an inline script exception for the course site.
            if path.name == "pocket.html":
                extra.append(("Content-Disposition",'attachment; filename="pocket.html"'))
                self._headers(status,"application/octet-stream",count,extra)
            else:
                self._headers(status,TYPES[ext],count,extra)
            if self.command=="HEAD":
                return
            source.seek(start)
            while count>0:
                data=source.read(min(CHUNK,count))
                if not data:
                    return
                self.wfile.write(data)
                count-=len(data)

    def _dispatch(self):
        room=self.server.room
        raw=self.raw_requestline.split()
        if len(raw)!=3 or not raw[1].isascii():
            bad()
        route=canonical_route(raw[1].decode("ascii"))
        local=self._check_context(route)
        post=self.command=="POST"
        if route=="/api/teacher":
            if not local or self._header("X-QM-Teacher")!="1":
                denied()
            body=room.teacher(self._body() if post else None)
            cookies=[] if equal(self._cookie("host"),room.teacher_cookie) else [self._set_cookie("host",room.teacher_cookie)]
            self._json(200,body,cookies)
            return
        if route=="/api/qr.svg" and not post:
            if not local or not equal(self._cookie("host"),room.teacher_cookie):
                denied()
            self._bytes(200,"image/svg+xml",room.picture())
            return
        if route in ("/api/room","/api/vote"):
            if (route=="/api/vote")!=post:
                raise APIError(405,"method","请求方法与课堂操作不符。")
            payload=self._body() if post else None
            obj,stamp,access=room.student(self._header("X-QM-Room"),self._cookie("round"),
                                          self._cookie("access"),payload)
            cookies=[]
            if stamp:
                cookies.append(self._set_cookie("round",stamp))
            if access:
                cookies.append(self._set_cookie("access",access))
            self._json(200,obj,cookies)
            return
        if post or route.startswith("/api/"):
            missing()
        site,lab=room.grant(self._cookie("access")) if not local else (False,"")
        path=room.files.path(route,teacher=local,shared_site=site,shared_lab=lab)
        if (not local and route.endswith(".html") and route not in ("/room/join.html","/pocket.html")
                and (site or lab)):
            audience=b"student" if site else b"lab"
            data=path.read_bytes().replace(b"<html ",b'<html data-room-view="'+audience+b'" ',1)
            self._bytes(200,TYPES[".html"],data)
            return
        self._file(path)

    def do_GET(self):
        self.close_connection=True
        self.sent=False
        try:
            self._dispatch()
        except APIError as exc:
            if not self.sent:
                self._json(exc.status,{"ok":False,"code":exc.code,"error":exc.message})
        except (socket.timeout,BrokenPipeError,ConnectionError):
            return
        except (OSError,ValueError,UnicodeError):
            if not self.sent:
                self._json(404,{"ok":False,"code":"not_found","error":"课堂资源暂不可用。"})
        except Exception:
            if not self.sent:
                self._json(500,{"ok":False,"code":"internal","error":"操作暂未完成，请刷新后重试。"})

    do_HEAD=do_GET
    do_POST=do_GET


def windows_private_addresses():
    """仅显式选择 --choose-lan 后调用系统本机地址表。无 DNS 查询或连通性探测。"""
    if os.name!="nt":
        return []
    import ctypes as ct

    class Row(ct.Structure):
        _fields_=[
            ("ip",ct.c_ubyte*4),("index",ct.c_uint32),("mask",ct.c_uint32),
            ("broadcast",ct.c_uint32),("size",ct.c_uint32),
            ("unused",ct.c_uint16),("kind",ct.c_uint16)
        ]

    class Table(ct.Structure):
        _fields_=[("count",ct.c_uint32),("first",Row)]

    lookup=ct.WinDLL("iphlpapi.dll").GetIpAddrTable
    lookup.argtypes=[ct.c_void_p,ct.POINTER(ct.c_uint32),ct.c_int32]
    lookup.restype=ct.c_uint32
    length=ct.c_uint32()
    if lookup(None,ct.byref(length),0)!=122:
        return []
    for _ in range(3):
        if not ct.sizeof(Table)<=length.value<=1_000_000:
            return []
        buf=ct.create_string_buffer(length.value)
        result=lookup(buf,ct.byref(length),0)
        if result==122:
            continue
        if result!=0:
            return []
        offset=Table.first.offset
        count=Table.from_buffer(buf).count
        if offset+count*ct.sizeof(Row)>ct.sizeof(buf):
            return []
        addresses=set()
        for i in range(count):
            row=Row.from_buffer(buf,offset+i*ct.sizeof(Row))
            ip=socket.inet_ntoa(bytes(row.ip))
            if private_ip(ip):
                addresses.add(ip)
        return sorted(addresses,key=ipaddress.IPv4Address)
    return []


def choose_address():
    print("仅在可信的同一局域网使用。课堂通过明文 HTTP 交流，请勿录入个人信息。")
    try:
        addresses=windows_private_addresses()
    except (OSError,AttributeError,ValueError):
        addresses=[]
    for i,addr in enumerate(addresses,1):
        print(f"  {i}. {addr}")
    if not addresses:
        print("没有可列出的私网 IPv4。可手动输入本机地址，或直接回车仅本机预演。")
    while True:
        try:
            reply=input("选一个本机私网 IPv4 编号或输入地址，直接回车仅在本机运行 > ").strip()
        except EOFError:
            return None
        if not reply:
            return None
        if re.fullmatch(r"[0-9]{1,4}",reply) and 1<=int(reply)<=len(addresses):
            return addresses[int(reply)-1]
        if private_ip(reply):
            return reply
        print("无效选择。仅接受列表中的编号或一个完整私网 IPv4。")


def arguments(argv=None):
    parser=argparse.ArgumentParser(description="工科量子力学课堂连线，默认仅本机可见。",allow_abbrev=False)
    modes=parser.add_mutually_exclusive_group()
    modes.add_argument("--local",action="store_true",help="仅监听 127.0.0.1（默认）")
    modes.add_argument("--lan",metavar="PRIVATE_IPV4",help="同时监听指定的本机私网 IPv4")
    modes.add_argument("--choose-lan",action="store_true",help="互动选择一个本机私网地址")
    parser.add_argument("--port",type=int,default=DEFAULT_PORT,help="端口，0 表示由系统分配")
    parser.add_argument("--no-browser",action="store_true",help="不自动打开主持页")
    args=parser.parse_args(argv)
    if not 0<=args.port<=65535:
        parser.error("端口须为 0 到 65535 的整数。")
    if args.lan is not None and not private_ip(args.lan):
        parser.error("--lan 后只接受完整的本机私网 IPv4。")
    return args


def _stop(server,thread):
    server.shutdown()
    thread.join(timeout=1.5)


@contextlib.contextmanager
def serving(root:Path, args):
    lan=choose_address() if args.choose_lan else args.lan
    files=CourseFiles(root)
    qr_class=load_qr_library()
    with contextlib.ExitStack() as closer:
        local=closer.enter_context(RoomHTTP((LOOPBACK,args.port)))
        port=local.server_port
        listeners=[local]
        if lan:
            listeners.append(closer.enter_context(RoomHTTP((lan,port))))
        room=Classroom(files,port,lan,qr_class)
        closer.callback(room.discard)
        for server in listeners:
            server.room=room
            thread=threading.Thread(target=server.serve_forever,args=(.15,),daemon=True)
            thread.start()
            closer.callback(_stop,server,thread)
        yield room


def main(argv=None):
    sys.dont_write_bytecode=True
    args=arguments(argv)
    try:
        with serving(Path(__file__).resolve().parent.parent,args) as room:
            url="http://"+authority(LOOPBACK,room.port)+"/classroom.html"
            print(f"主持页  {url}",flush=True)
            if room.lan:
                print("已启用所选私网地址。请在可信网络上使用，开启题目后再展示二维码。",flush=True)
            else:
                print("仅本机预演。使用主持页的学生预览入口，手机不能访问回环地址。",flush=True)
            print("关闭课堂会清除本次计票。按 Ctrl+C 或关闭此窗口可停止服务。",flush=True)
            if not args.no_browser:
                try:
                    import webbrowser
                    webbrowser.open(url,new=2)
                except Exception:
                    print("请手动打开上方主持页。",flush=True)
            stop=threading.Event()
            while not stop.wait(1):
                pass
    except KeyboardInterrupt:
        return 0
    except (APIError,FileNotFoundError,ImportError,SyntaxError,ValueError):
        print("课程包缺少必要文件或题库格式有误。请检查 room 目录、实验页和 Python 3.10 以上版本。",file=sys.stderr)
        return 2
    except OSError:
        print("启动失败。请检查所选地址是否属于本机、课程文件能否读取，以及端口是否被占用。可改用 --port 0。",file=sys.stderr)
        return 2
    return 0


if __name__=="__main__":
    raise SystemExit(main())
