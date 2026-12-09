#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Recordable 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Recordable — should this work be kept as a record",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Should this work be kept as a record",
        "og:description": "Decision, rights, budget, audit, history, registration and retention in eight signals. The list is never sent.",
        "twitter:title": "Recordable — should this work be kept as a record",
        "twitter:description": "Decisions settled in chat, dispositions never registered and registers with no retention, caught task by task.",
        "description": "Judge a work list on stage and output, decision, rights and disposition, budget and contract, audit and dispute, history, registration and retention in eight signals, and see which tasks should have been records but never were. The list never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ──
    "Recordable 홈": "Recordable home",
    "업무 기록화 판단": "Is this work a record",
    "주요 섹션": "Main sections",
    "목록": "List",
    "판정": "Verdict",
    "업무별": "By task",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "업무 목록 넣기로 바로 가기": "Skip to the work list input",
    # ── 히어로 ──
    "이 업무,": "Should this work",
    "기록으로 남겨야 하나": "be kept as a record",
    "업무 목록의 업무마다 수행단계와 산출형태, 의사결정, 권리·의무·처분, 예산·계약, 감사·분쟁, 이력·재현, 등록, 보존·보관을 여덟 신호로 판정합니다. 메신저로만 끝난 결정, 등록되지 않은 처분과 계약, 등록일 없이 대장에만 있는 기록, 처분인데 1년짜리인 보존기간을 행 번호로 짚고 고칠 순서를 남깁니다. 목록은 저장되지도 전송되지도 않습니다.": "For every task in a work list, Recordable judges eight signals: stage and output, decision, rights and disposition, budget and contract, audit and dispute, history, registration, and retention. Decisions settled only in chat, dispositions and contracts never registered, records sitting in a register with no date, and a disposition kept for one year are listed with row numbers and an order to fix. The list is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 목록 넣기": "Try my own list",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 업무": "sample tasks",
    "지적": "findings",
    "지적 10건": "10 findings",
    "전송": "sent",
    "표본 · 한빛구청 2026년 업무 목록": "Sample · Hanbit District Office, 2026 work list",
    "표본 업무 목록 판정 요약": "Sample work list verdict summary",
    "9행 · 14열": "9 rows · 14 columns",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "의사결정 흔적": "Decision trail",
    "권리·의무·처분": "Rights & disposition",
    "등록": "Registration",
    "보존·보관": "Retention & storage",
    "업무": "Task",
    "구분": "Class",
    "청년정책 기본계획": "Youth policy plan",
    "기록물": "Record",
    "있음": "yes",
    "공원 관리 용역": "Park maintenance contract",
    "재개발 협의": "Redevelopment talks",
    "없음": "no",
    "미등록": "Unregistered",
    "기록물 6/9": "Records 6/9",
    "등록 5/9": "Registered 5/9",
    # ── 01 목록 ──
    "01 — 목록": "01 — List",
    "업무마다 한 줄이면 됩니다": "One line per task is enough",
    "머리글 한 줄과 업무 한 건마다 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 의사결정·권리·의무·예산·계약·이력·재현은 예/아니오로, 감사·분쟁은 상·중·하로 적고, 산출형태는 전자문서·문서·메일·메신저·구두·사진 가운데 하나로 적어 주세요. 등록번호가 없으면 등록되지 않은 것으로 봅니다. 목록은 브라우저 안에서만 읽습니다.": "One header line and one line per task. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. Write decision, rights, budget, history and reproduce as yes or no; audit and dispute as high, medium or low; and the output as electronic, paper, mail, messenger, oral or photo. No register number means the task is not registered. The list is read inside the browser only.",
    "업무 목록": "Work list",
    "목록 파일 고르기": "Choose a list file",
    "표본 — 등록되지 않은 업무가 있는 목록": "Sample — a list with tasks that were never registered",
    "표본 — 기록으로 남긴 목록": "Sample — a list kept as records",
    "판정하기": "Check",
    "비우기": "Clear",
    "머리글 예 — 업무ID, 업무명, 수행단계, 산출형태, 의사결정, 권리·의무, 예산·계약, 감사·분쟁, 이력·재현, 등록번호, 등록일, 보존기간, 보관위치, 담당자. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — task ID, task, stage, output, decision, rights, budget, audit, history, register no, registered, retention, storage, owner. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──
    "02 — 판정": "02 — Verdict",
    "이 목록은 업무를 기록으로 남겼나": "Did this list keep its work as records",
    "점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 업무만 분모로 셉니다. 처분이 없는 업무가 처분을 남기지 않은 것으로 깎이지 않도록, 해당되는 업무 가운데 몇 건이 갖춰졌는지를 봅니다.": "The score is the sum of eight signals. Each signal counts only the tasks it applies to, so a task with no disposition is not penalised for failing to record one; what is measured is how many of the tasks it does apply to are satisfied.",
    "기록화 점수": "Record score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 업무 ──
    "03 — 업무": "03 — Tasks",
    "어느 업무부터 다시 볼까": "Which task to look at first",
    "막대 하나가 업무 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 업무부터 고치면 목록 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "Each bar is one task and its length is that row's score. Fixing the lowest first lifts the whole list fastest. Rows under 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "Under 75",
    "업무 수": "Tasks",
    "행 평균": "Row average",
    "가장 낮은 행": "Lowest row",
    "90점 미만": "Under 90",
    "구분·등록·보존": "Class, register, retention",
    "대화": "Conversation",
    "보존": "Retention",
    "문제 유형 필터": "Issue filter",
    # ── 04 할 일 ──
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 목록을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same list in again and record how the score and the number of flagged rows moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ──
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "업무마다 그 숫자가 나온 조건(업무 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 업무의 내용을 판정하지 않고, 사람이 다시 볼 업무와 자리를 정리할 뿐입니다.": "Every number is stated with the conditions that produced it — the number of tasks, the criteria applied and their basis. This report does not judge what the work was about; it sets out the tasks a person should look at again.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "업무와 관련해 생산·접수했으면 기록물이다": "Produced or received in the course of work, it is a record",
    "기록물은 공공기관이 업무와 관련하여 생산하거나 접수한 문서·도서·대장·카드·도면·시청각물·전자문서 등 모든 형태의 기록정보 자료와 행정박물입니다. 종이 문서만이 아니라 메신저 대화, 메일, 사진, 영상도 업무 과정에서 생산·접수했으면 기록물이 될 수 있습니다.": "A record is any information material and administrative artefact — document, book, register, card, drawing, audiovisual item, electronic document — that a public institution produced or received in the course of its work. It is not only paper: a messenger conversation, a mail, a photo or a video can be a record when produced or received in that course.",
    "결정·처분·계약·감사는 남겨야 한다": "Decisions, dispositions, contracts and audits must be kept",
    "주요 정책·사업의 조사·연구·검토 내용과 결과, 주요 회의의 회의록, 주요 업무의 시청각 기록물은 기록물로 생산해야 합니다. 생산·접수한 기록물은 등록·분류·편철하고, 보존기간·보관장소·공개 여부를 정해 관리해야 합니다. 이 도구는 의사결정·권리·의무·처분·예산·계약·감사·분쟁 가운데 하나라도 걸리는 업무를 기록물로 봅니다.": "The research, review and results behind major policies and projects, the minutes of major meetings and the audiovisual records of major work must be produced as records. Records produced or received must be registered, classified and filed, and managed with a retention period, a storage place and an access decision. This tool treats any task touching a decision, a right or duty, a disposition, a budget or contract, or an audit or dispute as a record.",
    "목록은 남지 않는다": "The list does not stay",
    "붙여넣은 목록은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 목록이며, 실제 업무나 인물과 관계가 없습니다.": "A pasted list is read inside the browser and nothing is stored when the check ends. Reports and CSV files are created only when the user saves them. Every sample is a fictional list of a fictional office (Hanbit District Office) and has nothing to do with real work or people.",
    "이 도구는 목록에 적힌 글자만 셉니다. 산출물이 실제로 있는지, 등록번호가 실제 대장에 있는지, 업무의 내용이 기록물로 남을 만한지 열어 보지 않습니다. 기관이 정한 기록관리기준표와 지침에 따라 달리 판단할 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts what the list says. It does not open the output, check the register number against a real register, or judge whether the work was worth recording. An office may decide differently under its own retention schedule and guidance, so a low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
    # ── 바닥글 ──
    "업무 목록의 업무마다 수행단계·산출형태, 의사결정, 권리·의무·처분, 예산·계약, 감사·분쟁, 이력·재현, 등록, 보존·보관을 여덟 신호로 판정하고 기록물이어야 하는데 등록되지 않은 업무를 짚는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every task in a work list on eight signals — stage and output, decision, rights and disposition, budget and contract, audit and dispute, history, registration, and retention — and points out tasks that should be records but were never registered. It neither stores nor sends the list.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT Licence · no personal data processed",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 목록을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the list in your browser. Please turn on JavaScript.",
    "바닥글 링크": "Footer links",
}

(ROOT / "data/i18n-ko-en.json").write_text(
    json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(f"사전 {len(DICT)}키 → data/i18n-ko-en.json")
