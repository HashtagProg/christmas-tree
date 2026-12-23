# 함께 키우는 크리스마스 트리

누구나 따뜻한 글을 남기면 **양말, 별, 지팡이 사탕, 오너먼트 볼, 선물 상자, 황금 종, 진저브레드** 장식이 트리에 달리고, 장식물을 클릭하면 글을 읽을 수 있는 공용 인터랙티브 크리스마스 트리입니다.

글이 쌓여 빈 자리가 부족해지면 트리가 **아래쪽으로 새로운 나뭇가지 단을 펼치며 무한히 성장**합니다. (기존 장식의 위치는 그대로 유지됩니다.)

---

## 주요 기능

- **7가지 SVG 장식물 × 6가지 색상** 조합 및 랜덤 선택, 작성 시 실시간 미리보기
- **무한 성장형 트리**: 2단(6자리) 아기 트리에서 시작해 자리가 찰 때마다 3단(12자리), 4단(20자리)... 로 자동 확장
- **장식 클릭 → 엽서형 모달**: 이전/다음 버튼과 키보드 방향키(`←`, `→`, `Esc`)로 장식 글 둘러보기
- **검색 및 전체 보기**: 닉네임·내용·장식 이름으로 찾기, 커진 트리를 한눈에 보는 `전체 보기` 토글
- **실시간 동기화**: 30초 간격 자동 새로고침 + 수동 새로고침 버튼
- **별도 DB 스키마 불필요**: Upstash Redis 리스트 하나에 저장 (로컬 개발 시에는 `.data/ornaments.json` 자동 폴백)

---

## 로컬 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 열면 됩니다.  
로컬 환경에 Redis 환경변수가 없으면 자동으로 `.data/ornaments.json` 파일에 저장됩니다.

---

## Vercel 배포 + Upstash Redis 연결 (무료)

1. 이 저장소를 GitHub에 푸시하고 **Vercel**에서 Import하여 배포합니다.
2. Vercel 프로젝트 대시보드 → **Storage** 탭 → **Create Database** → **Upstash Redis** (Free 티어)를 선택해 연결합니다.
   - `UPSTASH_REDIS_REST_URL`과 `UPSTASH_REDIS_REST_TOKEN` (또는 `KV_REST_API_URL`/`KV_REST_API_TOKEN`)이 자동으로 환경변수에 주입됩니다.
3. 프로젝트를 한 번 **Redeploy**하면 모든 방문자가 하나의 공용 트리를 함께 꾸밀 수 있습니다.

---

## (선택) 관리자 삭제 기능

부적절한 글을 삭제할 수 있도록 Vercel 환경변수에 `ADMIN_SECRET`을 설정한 뒤, 아래와 같이 호출할 수 있습니다.

```bash
curl -X DELETE "https://<your-domain>/api/ornaments?id=<ORNAMENT_ID>" \
  -H "x-admin-secret: <ADMIN_SECRET>"
```
