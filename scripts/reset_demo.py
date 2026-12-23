"""데모 계정 초기화: 기존 기록, 루틴, 목표 삭제 후 오늘(Asia/Seoul) 기준 최근 12주치 기록과 기본 루틴, 목표 재생성.

환경 변수: LIFTLOG_BASE_URL, DEMO_EMAIL, DEMO_PASSWORD, LIFTLOG_API_URL(선택: 백엔드 직접 주소, 기동 대기용)
표준 라이브러리만 사용 (GitHub Actions에서 별도 설치 없이 실행).
"""

import datetime
import json
import os
import random
import time
import urllib.error
import urllib.request
from zoneinfo import ZoneInfo

BASE_URL = os.environ["LIFTLOG_BASE_URL"].rstrip("/")
EMAIL = os.environ["DEMO_EMAIL"]
PASSWORD = os.environ["DEMO_PASSWORD"]
API_URL = os.environ.get("LIFTLOG_API_URL", "").rstrip("/")
NICKNAME = "데모"
WEEKS = 12
TIMEOUT = 150  # 요청당 응답 대기
WAKE_DEADLINE = 300  # 휴면 인스턴스 기동 최대 대기(초)

# 분할별 (종목, 시작 무게 kg, 주당 증가량, 세트, 횟수)
PLAN = {
    "push": [("벤치프레스", 60, 1.25, 4, 8), ("오버헤드 프레스", 35, 0.6, 3, 8),
             ("인클라인 덤벨 프레스", 20, 0.5, 3, 10), ("트라이셉스 푸시다운", 25, 0.5, 3, 12)],
    "pull": [("데드리프트", 90, 2.5, 3, 5), ("바벨 로우", 50, 1.0, 4, 8),
             ("랫 풀다운", 45, 1.0, 3, 10), ("바벨 컬", 25, 0.5, 3, 10)],
    "legs": [("스쿼트", 80, 2.0, 4, 6), ("루마니안 데드리프트", 60, 1.25, 3, 8),
             ("레그 프레스", 120, 2.5, 3, 10), ("행잉 레그 레이즈", 0, 0, 3, 12)],
    "full": [("스쿼트", 70, 1.5, 3, 8), ("벤치프레스", 55, 1.0, 3, 10), ("풀업", 0, 0, 3, 8),
             ("사이드 레터럴 레이즈", 7, 0.2, 3, 15), ("케틀벨 스윙", 16, 0, 3, 15)],
}
SCHEDULE = [(0, "push"), (1, "pull"), (3, "legs"), (5, "full")]  # 월, 화, 목, 토
DELOAD_WEEK = 7
ROUTINES = {"push": "밀기 (가슴·어깨·삼두)", "pull": "당기기 (등·이두)", "legs": "하체"}
WEEKLY_GOAL = 4
EXERCISE_GOALS = {"벤치프레스": 80, "스쿼트": 110, "데드리프트": 115, "오버헤드 프레스": 50}  # 목표 중량 kg


class Api:
    def __init__(self):
        self.token = None

    def call(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        request = urllib.request.Request(BASE_URL + path, data=data, method=method)
        request.add_header("Content-Type", "application/json")
        if self.token:
            request.add_header("Authorization", f"Bearer {self.token}")
        try:
            with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
                raw = response.read()
                return response.status, json.loads(raw) if raw else None
        except urllib.error.HTTPError as error:
            raw = error.read()
            try:
                return error.code, json.loads(raw) if raw else None
            except ValueError:  # 프록시·게이트웨이 오류 페이지(HTML 등)
                return error.code, raw[:200].decode(errors="replace")


def wake_backend():
    """휴면 상태의 무료 인스턴스를 깨우고 /actuator/health가 UP이 될 때까지 대기."""
    if not API_URL:
        return
    deadline = time.monotonic() + WAKE_DEADLINE
    while True:
        try:
            with urllib.request.urlopen(API_URL + "/actuator/health", timeout=60) as response:
                if b"UP" in response.read():
                    return
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            pass
        if time.monotonic() > deadline:
            raise SystemExit(f"backend not ready within {WAKE_DEADLINE}s")
        time.sleep(10)


def plate(weight):
    return round(weight / 2.5) * 2.5 if weight >= 20 else round(weight * 2) / 2


def build_workouts(today, rnd):
    start = today - datetime.timedelta(days=today.weekday(), weeks=WEEKS - 1)
    workouts = []
    for week in range(WEEKS):
        for weekday, kind in SCHEDULE:
            day = start + datetime.timedelta(weeks=week, days=weekday)
            if day > today or rnd.random() < 0.12:
                continue
            factor = 0.85 if week == DELOAD_WEEK else 1.0
            entries = []
            for name, base, step, sets, reps in PLAN[kind]:
                weight = plate((base + step * week) * factor)
                entries.append((name, [(weight, max(1, reps - (i == sets - 1 and rnd.random() < 0.5)))
                                       for i in range(sets)]))
            memo = "디로드 주간" if week == DELOAD_WEEK and weekday == 0 else None
            workouts.append((day, rnd.choice([50, 55, 60, 65, 70, 75]), memo, entries))
    # 최근 이틀 보조 운동: 연속 운동일과 최근 PR 표시용
    accessory = [("바벨 컬", [(30, 10)] * 3), ("트라이셉스 푸시다운", [(32.5, 12)] * 3),
                 ("사이드 레터럴 레이즈", [(9, 15)] * 3)]
    recorded = {w[0] for w in workouts}
    for day in (today - datetime.timedelta(days=1), today):
        if day not in recorded:
            workouts.append((day, 40, None, accessory))
    return workouts


def main():
    wake_backend()
    api = Api()
    status, body = api.call("POST", "/api/auth/login", {"email": EMAIL, "password": PASSWORD})
    if status == 401:
        status, body = api.call("POST", "/api/auth/signup",
                                {"email": EMAIL, "password": PASSWORD, "nickname": NICKNAME})
    assert status in (200, 201), (status, body)
    api.token = body["accessToken"]

    status, _ = api.call("PATCH", "/api/me", {"nickname": NICKNAME, "unit": "KG"})
    assert status == 200, status

    deleted, cursor = 0, None
    while True:
        query = f"?size=50&cursor={cursor}" if cursor else "?size=50"
        status, page = api.call("GET", "/api/workouts" + query)
        assert status == 200, (status, page)
        for item in page["items"]:
            status, _ = api.call("DELETE", f"/api/workouts/{item['id']}")
            assert status == 204, status
            deleted += 1
        cursor = page["nextCursor"]
        if not cursor:
            break

    status, routines = api.call("GET", "/api/routines")
    assert status == 200, (status, routines)
    for routine in routines:
        status, _ = api.call("DELETE", f"/api/routines/{routine['id']}")
        assert status == 204, status

    _, exercises = api.call("GET", "/api/exercises")
    ids = {e["name"]: e["id"] for e in exercises if not e["custom"]}
    today = datetime.datetime.now(ZoneInfo("Asia/Seoul")).date()
    workouts = build_workouts(today, random.Random(7))
    for day, duration, memo, entries in workouts:
        request = {
            "performedAt": day.isoformat(),
            "durationMin": duration,
            "exercises": [{"exerciseId": ids[name], "sets": [{"weightKg": w, "reps": r} for w, r in sets]}
                          for name, sets in entries],
        }
        if memo:
            request["memo"] = memo
        status, body = api.call("POST", "/api/workouts", request)
        assert status == 201, (status, body)

    for kind, name in ROUTINES.items():
        request = {
            "name": name,
            "exercises": [{"exerciseId": ids[exercise],
                           "sets": [{"weightKg": plate(base + step * (WEEKS - 1)), "reps": reps}] * sets}
                          for exercise, base, step, sets, reps in PLAN[kind]],
        }
        status, body = api.call("POST", "/api/routines", request)
        assert status == 201, (status, body)

    status, goals = api.call("GET", "/api/goals")
    assert status == 200, (status, goals)
    for goal in goals["exercises"]:
        status, _ = api.call("DELETE", f"/api/goals/exercises/{goal['exerciseId']}")
        assert status == 204, status
    for exercise, target in EXERCISE_GOALS.items():
        status, body = api.call("PUT", f"/api/goals/exercises/{ids[exercise]}", {"targetWeightKg": target})
        assert status == 204, (status, body)
    status, body = api.call("PUT", "/api/goals/weekly", {"targetCount": WEEKLY_GOAL})
    assert status == 204, (status, body)

    print(f"deleted={deleted} created={len(workouts)} today={today}")


if __name__ == "__main__":
    main()
