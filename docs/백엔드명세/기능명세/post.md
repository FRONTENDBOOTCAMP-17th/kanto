# 게시글·거래·결제 기능 명세

## 개요
구인·렌탈·중고 게시글의 생성(도배·금칙어 차단), 소프트 삭제와 30일 후 영구 정리, 업로드 이미지 유해성 검수를 담당한다. 중고 거래는 채팅방 안에서 예약 표시와 Xendit 기반 안전결제(에스크로: 결제 요청 → 결제 → 수령 확인 → 판매자 정산)와 거래 후기로 이어진다. 헤더 공지 배너용 공개 공지 조회도 이 도메인에 포함한다.
API 상세는 [api/post.md](../api/post.md), 공통 인증·응답 규칙은 [00-공통규칙.md](../00-공통규칙.md)를 따른다.

## 사용자 시나리오

1. **게시글 작성(구인·렌탈·중고)**
   - 주어진 상황: 로그인한 사용자가 작성 폼을 채웠다.
   - 사용자가 할 때: 등록을 누른다.
   - 그러면 결과: 서버가 `posts` 행(`status='active'`)을 만들고 `postId`를 돌려준다. 이후 클라이언트가 이미지와 상세 행을 저장한다.
   - 인수 기준:
     - 최근 `spam_config.post_window_sec`(기본 60초) 안에 본인 글이 `post_max_count`(기본 3)개 이상이면 `RATE_LIMIT`로 거부된다.
     - 제목+본문에 `post` 범위 금칙어가 포함되면 `PROFANITY`로 거부된다.
     - 관심 카테고리/키워드가 맞는 다른 사용자에게 새 글 알림이 생성된다(DB 트리거).

2. **작성 전 도배 한도 확인**
   - 주어진 상황: 중고 글 작성 폼을 연 로그인 사용자.
   - 사용자가 할 때: 제출 직전 클라이언트가 한도를 확인한다.
   - 그러면 결과: 한도 안이면 `200 { allowed: true }`, 초과면 `429`와 안내 문구를 받는다.
   - 인수 기준: 판정 기준(윈도우·횟수·집계 대상)이 시나리오 1과 같다.

3. **게시글 삭제**
   - 주어진 상황: 본인 글 상세 화면.
   - 사용자가 할 때: 삭제를 누른다.
   - 그러면 결과: 글이 `status='deleted'`, `deleted_at=now()`로 바뀌고 해당 유형 상세 페이지와 메인 페이지 캐시가 무효화된다.
   - 인수 기준: 작성자가 아니면 `403`, 미로그인은 `401`, 없는 글은 `404`.

4. **삭제 글 영구 정리**
   - 주어진 상황: 소프트 삭제 후 30일이 지난 글이 있다.
   - 사용자가 할 때: 예약 작업이 매일 03:00(UTC) `CRON_SECRET`으로 호출한다.
   - 그러면 결과: 해당 글의 Storage `images` 버킷 이미지가 지워지고 `posts` 행이 삭제된다(자식 행 CASCADE, 거래·후기의 `post_id`는 NULL).
   - 인수 기준: 시크릿이 없거나 틀리면 `401`이고 아무것도 지우지 않는다. 응답에 삭제 글 수와 삭제 이미지 수가 담긴다.

5. **이미지 검수**
   - 주어진 상황: 사용자가 작성 폼에 이미지를 첨부했다.
   - 사용자가 할 때: 클라이언트가 축소한 data URL을 검수 API로 보낸다.
   - 그러면 결과: 성인·폭력·혐오·불법 4개 점수 중 하나라도 임계값(기본 0.7) 이상이면 `allowed=false, action="block"`.
   - 인수 기준: 검수 모델 오류·8초 초과 시 `allowed=false, action="review", degraded=true`(fail-closed). 같은 IP에서 60초 창 안에 30회를 넘으면 `429`.

6. **예약중 표시**
   - 주어진 상황: 판매자가 구매 희망자와 채팅 중이다.
   - 사용자가 할 때: 예약중 토글을 바꾼다.
   - 그러면 결과: `posts.is_reserved`가 바뀌고 채팅방에 "판매자가 예약중으로 변경했습니다"/"판매자가 예약중을 취소했습니다" 시스템 메시지가 남는다.
   - 인수 기준: 작성자가 아닌 사용자의 변경은 RLS로 반영되지 않는다.

7. **안전결제 요청**
   - 주어진 상황: 정산 계좌를 등록한 판매자가 본인 글의 채팅방에 있다.
   - 사용자가 할 때: 금액을 입력해 결제를 요청한다.
   - 그러면 결과: `pending` 거래가 생성되고 채팅방에 결제 카드 메시지("안전결제 요청 · ₱금액")가 전송된다.
   - 인수 기준: 금액은 양의 정수. 작성자가 아니면 거부. 정산 계좌가 없으면 거부. 같은 채팅방에 `paid`/`released` 거래나 24시간 이내 `pending` 거래가 있으면 거부.

8. **결제**
   - 주어진 상황: 구매자에게 `pending` 결제 카드가 보인다.
   - 사용자가 할 때: 결제하기를 누른다.
   - 그러면 결과: Xendit 인보이스 URL을 받아 이동한다. 결제 후 Xendit 웹훅이 거래를 `paid`로 바꾸고 "결제가 완료되었습니다 · …" 시스템 메시지를 보낸다.
   - 인수 기준: 구매자만, `pending`일 때만 가능. 이미 발급된 인보이스는 재사용. 웹훅은 `x-callback-token`이 맞을 때만 처리하고 `pending` 거래에만 반영한다. `EXPIRED` 콜백은 `expired`로 바꾼다.

9. **수령 확인과 정산**
   - 주어진 상황: 거래가 `paid` 상태다.
   - 사용자가 할 때: 구매자가 수령 확인을 누른다.
   - 그러면 결과: 거래가 `released`가 되고, 시스템 메시지가 남고, 판매자 계좌로 Xendit 송금이 요청된다.
   - 인수 기준: 구매자만, `paid`일 때만 가능. 동시 요청 중 하나만 `released` 전이에 성공한다. 판매자 계좌가 없으면 거부. 송금 실패는 응답을 실패시키지 않는다.

10. **거래 취소**
    - 주어진 상황: 거래가 `pending` 상태다.
    - 사용자가 할 때: 구매자 또는 판매자가 취소한다.
    - 그러면 결과: 거래가 `cancelled`가 된다.
    - 인수 기준: 당사자가 아니거나 `pending`이 아니면 거부.

11. **거래 후기**
    - 주어진 상황: 거래가 `released`이고 채팅 배너에 후기 작성이 표시된다.
    - 사용자가 할 때: 별점(1~5)과 내용을 작성한다.
    - 그러면 결과: 상대방에 대한 후기가 저장되고 상대방 `users.avg_rating`이 갱신된다.
    - 인수 기준: 당사자만, 거래당 작성자별 1회. 이미 작성했으면 배너의 `reviewableTransactionId`가 `null`.

12. **공지 배너**
    - 주어진 상황: 아무 방문자.
    - 사용자가 할 때: 페이지를 연다.
    - 그러면 결과: 로케일에 맞는 제목으로 아직 끝나지 않은 공지 목록을 받는다.
    - 인수 기준: `ko`/`en`/`fil` 외 로케일은 `404 []`. 번역 제목이 없으면 기본 제목. 응답은 최대 5분 캐시되며 관리자 수정 시 즉시 갱신된다.

## 기능 요구사항

- **FR-POST-01** 시스템은 로그인 사용자의 구인·렌탈·중고 글 `posts` 행을 `status='active'`, `view_count=0`, `like_count=0`으로 생성하고 `postId`를 반환해야 한다. ([POST-API-07](../api/post.md#post-api-07-post-apijobs), [POST-API-08](../api/post.md#post-api-08-post-apirentals), [POST-API-09](../api/post.md#post-api-09-post-apiused-goods))
- **FR-POST-02** 시스템은 글 생성 전에 `profanity_rules` 중 `post` 범위 단어가 검사 텍스트에 대소문자 무시 부분 일치하면 생성을 거부해야 한다. 규칙 조회 실패 시에는 통과시켜야 한다(fail-open). ([POST-API-07](../api/post.md#post-api-07-post-apijobs), [POST-API-08](../api/post.md#post-api-08-post-apirentals), [POST-API-09](../api/post.md#post-api-09-post-apiused-goods))
- **FR-POST-03** 시스템은 최근 `post_window_sec`초 동안 본인 `posts` 수(상태 무관)가 `post_max_count` 이상이면 글 생성을 거부해야 한다. `spam_config` 조회 실패 시 60초/3회를 써야 한다. ([POST-API-03](../api/post.md#post-api-03-get-apipostsrate-check), [POST-API-07](../api/post.md#post-api-07-post-apijobs))
- **FR-POST-04** 시스템은 도배 한도 판정 결과를 생성 없이 조회할 수 있게 해야 한다. ([POST-API-03](../api/post.md#post-api-03-get-apipostsrate-check))
- **FR-POST-05** 시스템은 작성자 본인의 요청일 때만 글을 `status='deleted'`, `deleted_at=now()`로 소프트 삭제하고 해당 유형 상세 페이지·메인 페이지 캐시를 무효화해야 한다. ([POST-API-01](../api/post.md#post-api-01-delete-apipostsid))
- **FR-POST-06** 시스템은 `CRON_SECRET` Bearer 인증을 통과한 호출에서만, 삭제 후 30일이 지난 글의 이미지(jobs `images`·`company_logo`, rentals·used_goods `images`)를 Storage `images` 버킷에서 지우고 `posts` 행을 영구 삭제해야 한다. ([POST-API-02](../api/post.md#post-api-02-post-apipostscleanup))
- **FR-POST-07** 시스템은 data URL 이미지를 Groq 비전 모델로 4개 카테고리 점수화하고, 임계값(기본 0.7, 요청의 `policy`로 덮어쓰기 가능) 이상이면 차단으로, 검수 실패·8초 타임아웃이면 검토 필요(`allowed=false`)로 응답해야 한다. ([POST-API-04](../api/post.md#post-api-04-post-apimoderate-image))
- **FR-POST-08** 시스템은 이미지 검수 요청을 IP당 30회로 제한해야 한다(Redis 키 TTL 60초, 요청마다 갱신). ([POST-API-04](../api/post.md#post-api-04-post-apimoderate-image))
- **FR-POST-09** 시스템은 로그인 사용자의 요청으로 게시글 유형별 상세 페이지와 메인 페이지 캐시를 무효화해야 한다. ([POST-API-10](../api/post.md#post-api-10-post-apipostsrevalidate))
- **FR-POST-10** 시스템은 게시글 `is_reserved`를 변경하고, 채팅방에 예약 변경 시스템 메시지를 남겨야 한다. ([POST-API-17](../api/post.md#post-api-17-patch-apipostsidreserve), [POST-API-18](../api/post.md#post-api-18-post-apichatchatidreserve-messages))
- **FR-POST-11** 시스템은 판매자(게시글 작성자)이고 정산 계좌가 등록돼 있으며 채팅방에 진행 중 거래가 없을 때만 `pending` 거래(`external_id = "txn_<uuid>"`, 제목 스냅샷 포함)와 결제 카드 메시지를 생성해야 한다. 상대가 채팅방을 나간 상태면 복귀시켜야 한다. ([POST-API-11](../api/post.md#post-api-11-post-apichatchatidpayment-requests))
- **FR-POST-12** 시스템은 "진행 중 거래"를 `paid`·`released` 거래 또는 생성 24시간 이내 `pending` 거래로 판정해야 한다. ([POST-API-11](../api/post.md#post-api-11-post-apichatchatidpayment-requests), [POST-API-16](../api/post.md#post-api-16-get-apichatchatidbanner-state))
- **FR-POST-13** 시스템은 구매자가 `pending` 거래 결제를 시작하면 Xendit 인보이스(PHP)를 만들어 URL을 저장·반환하고, 이미 있으면 재사용해야 한다. ([POST-API-12](../api/post.md#post-api-12-post-apitransactionsidcheckout))
- **FR-POST-14** 시스템은 `x-callback-token`이 `XENDIT_CALLBACK_TOKEN`과 일치하는 웹훅만 처리하고, `pending` 거래에 대해 `PAID`/`SETTLED` → `paid`(+`paid_at`, 인보이스 ID, 시스템 메시지), `EXPIRED` → `expired`로 전이해야 한다. 그 외 경우는 변경 없이 `200 { received: true }`를 반환해야 한다. ([POST-API-05](../api/post.md#post-api-05-post-apipaymentxenditwebhook))
- **FR-POST-15** 시스템은 구매자의 수령 확인 시 `paid → released`를 조건부 UPDATE로 한 번만 전이하고, 게시글 판매완료 표시, 시스템 메시지, 판매자 계좌 Xendit 송금(`external_id = "release_<id>"`)을 수행해야 한다. 송금 실패는 로그만 남겨야 한다. ([POST-API-13](../api/post.md#post-api-13-post-apitransactionsidconfirm-receipt))
- **FR-POST-16** 시스템은 거래 당사자가 `pending` 거래를 `cancelled`로 바꿀 수 있게 해야 한다. ([POST-API-14](../api/post.md#post-api-14-post-apitransactionsidcancel))
- **FR-POST-17** 시스템은 `released` 거래의 당사자가 거래당 1회, 별점 1~5의 후기를 상대방에게 남기게 하고 상대방 평균 평점을 갱신해야 한다. ([POST-API-15](../api/post.md#post-api-15-post-apitransactionsidreviews))
- **FR-POST-18** 시스템은 채팅방별로 후기 작성 가능한 최신 거래 ID와 결제 요청 차단 여부를 반환해야 한다. ([POST-API-16](../api/post.md#post-api-16-get-apichatchatidbanner-state))
- **FR-POST-19** 시스템은 로케일별로 종료되지 않은 공지를 번역 제목(없으면 기본 제목)으로 반환하고, 지원하지 않는 로케일은 `404 []`, 조회 실패는 `200 []`로 응답해야 한다. ([POST-API-06](../api/post.md#post-api-06-get-apinoticeslocale))

## 비기능 요구사항

- **권한·RLS**
  - 서버 검사가 있는 곳: 삭제(작성자), 결제 요청(작성자), 결제·수령 확인(구매자), 취소·후기(당사자), cron(`CRON_SECRET`), 웹훅(토큰).
  - RLS에만 의존하는 곳: 예약 변경(`posts` UPDATE는 작성자·admin), 예약 메시지(`messages` INSERT는 `sender_id = my_user_id()`이고 참여자), 결제 요청의 채팅방 조회(`chats` 참여자만 SELECT).
  - `transactions`는 RLS상 참여자 SELECT만 있고 INSERT/UPDATE 정책이 없다. 모든 쓰기는 admin 클라이언트로 서버에서 한다.
  - 글 생성은 admin 클라이언트 INSERT라 `posts` INSERT RLS를 거치지 않는다. 상세 행·이미지는 클라이언트가 RLS 아래에서 직접 쓴다.
  - 정지 사용자 차단 검사는 이 도메인 API에 없다(`proxy.ts`가 작성 페이지 진입만 막음).
- **도배·남용 방지**
  - 글 작성: DB `spam_config` 기반 고정 윈도우 카운트. 판정과 INSERT가 원자적이지 않아 동시 요청 시 한도를 넘을 수 있다.
  - 금칙어: 서버 강제. 단 구인 글은 클라이언트가 보낸 `profanityText`만 검사하고, 상세 본문은 클라이언트가 직접 저장하므로 검사 텍스트와 실제 저장 내용이 같다는 보장이 없다.
  - 이미지 검수: IP당 Upstash Redis 카운트(get→incr→expire, 비원자적). 인증 없는 공개 API다.
- **웹훅 보안**: 공유 비밀 헤더 문자열 비교(상수 시간 비교 아님). 서명 검증·IP 허용 목록 없음.
- **멱등성**
  - 웹훅: `pending`일 때만 반영하므로 순차 재전송에는 멱등. 읽기 후 무조건 UPDATE라 동시 중복 콜백에는 시스템 메시지가 중복될 수 있다.
  - 수령 확인: `status='paid'` 조건부 UPDATE로 원자적 선점. 송금 `external_id`를 `release_<id>`로 고정.
  - 결제 시작: 저장된 인보이스 URL 재사용. 동시 호출은 막지 않는다.
  - 후기: 애플리케이션 레벨 중복 확인만 있다.
- **데이터 일관성**
  - 다단계 쓰기(거래 INSERT → 메시지 INSERT, 수령 확인 → 게시글 UPDATE → 메시지 → 송금, 이미지 삭제 → DB 삭제)는 DB 트랜잭션 없이 순차 실행된다.
  - 시스템 메시지 실패, 송금 실패, 게시글 판매완료 UPDATE 실패는 응답을 실패시키지 않는다.
  - `users.avg_rating`은 트리거(`ROUND(AVG,2)`)와 코드(`recalcAvgRating`, 반올림 없음)가 함께 갱신한다.
- **성능·캐시**
  - 공지 API: ISR 300초 + 관리자 수정 시 경로 재검증.
  - 게시글 상세: 특정 id가 아니라 유형별 상세 라우트 전체와 메인을 무효화한다.
  - 이미지 검수: 8초 타임아웃, Groq 503/429 시 최대 3회(1.5초·3초 대기).
  - 정리 cron: 대상 건수 제한·배치 처리 없음.

## 미확인 사항

- [NEEDS CLARIFICATION: Vercel Cron은 GET으로 호출하지만 `/api/posts/cleanup`은 POST만 있음 — 현재 예약 정리가 실제로 실행되는지, Node 스케줄러가 쓸 메서드]
- [NEEDS CLARIFICATION: `transactions.chat_id → chats.id`가 NO ACTION이라, 거래가 걸린 채팅방이 있는 게시글은 cleanup의 CASCADE 삭제가 실패할 수 있음 — 정리 정책]
- [NEEDS CLARIFICATION: 수령 확인의 `posts` `is_sold` UPDATE가 구매자 세션(RLS: 작성자·admin만 UPDATE)이라 실제로 반영되는지, admin 클라이언트로 바꿀지]
- [NEEDS CLARIFICATION: 정산 송금(disbursement) 실패 시 재시도·알림 경로와 Disbursement 콜백 처리 필요 여부]
- [NEEDS CLARIFICATION: 웹훅·취소의 상태 전이를 `status='pending'` 조건부 UPDATE로 원자화해도 되는지]
- [NEEDS CLARIFICATION: 웹훅에서 404(거래 없음) 응답 시 Xendit 재시도 동작]
- [NEEDS CLARIFICATION: 결제 시작 동시 호출 시 같은 `external_id`로 인보이스가 두 번 생성될 때 Xendit의 처리]
- [NEEDS CLARIFICATION: 거래 취소 시 발급된 Xendit 인보이스를 만료시킬지]
- [NEEDS CLARIFICATION: 24시간 지난 `pending` 거래를 DB에서 `expired`로 바꾸는 작업이 없음(Xendit `EXPIRED` 콜백에만 의존) — 의도인지]
- [NEEDS CLARIFICATION: 결제 요청 시 `postId`와 채팅방의 `chats.post_id` 일치 검사를 추가할지]
- [NEEDS CLARIFICATION: 후기 중복 방지를 DB UNIQUE(`transaction_id`, `reviewer_id`)로 보장할지, `avg_rating` 자릿수 기준]
- [NEEDS CLARIFICATION: 이미지 검수 API의 본문 크기 상한과 공개 `policy` 덮어쓰기 유지 여부, 인증 요구 여부]
- [NEEDS CLARIFICATION: 배너 상태 API에 채팅방 참여자 검사를 추가할지]
- [NEEDS CLARIFICATION: 예약 변경 시 소유 검사·ISR 재검증 추가 여부, 예약 변경과 시스템 메시지 API 통합 여부]
- [NEEDS CLARIFICATION: 게시글 생성·수정의 상세 행 저장(현재 클라이언트 직접)까지 Node로 옮길지 — 금칙어 검사 대상 확정과 고아 `posts` 행 방지에 영향]
- [NEEDS CLARIFICATION: Server Action 오류는 throw 메시지 문자열(`RATE_LIMIT` 등)로 구분되는데, 프로덕션 빌드에서 메시지가 클라이언트에 그대로 전달되는지 — 제안 REST의 오류 코드 체계 결정에 필요]
- [NEEDS CLARIFICATION: 공지 캐시를 Node(CDN 무효화)로 옮길지 Next에 남길지, 게시글 상세 재검증 엔드포인트의 위치·인증 방식]
- [NEEDS CLARIFICATION: 게시글 생성·삭제 API에서 정지 사용자(`suspended_until`)를 서버에서 차단할지]
