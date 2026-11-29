# 채팅·모임·AI API

범위: 1:1 채팅(조회·목록·전송·읽음·나가기·차단 상태), Kanto GO 번개모임(목록·상세·생성·참여·취소·종료·관리자), 모임 단체채팅(방·메시지·읽음·방 내 차단·멤버), AI 고객센터 챗봇(스트리밍) (domain code `CHAT`).

| ID | Method | Path | 이름 | 권한 | 현재 구현 |
| --- | --- | --- | --- | --- | --- |
| CHAT-API-01 | GET | `/api/chat/{id}` | 1:1 채팅방 조회 | 채팅방 참여자 | Route Handler |
| CHAT-API-02 | GET | `/api/chat/list` | 내 1:1 채팅 목록 | 로그인 사용자 | Route Handler |
| CHAT-API-03 | POST | `/api/ai/chat` | AI 챗봇 응답(SSE 스트리밍) | 공개 | Route Handler |
| CHAT-API-04 | GET | `/api/chat/{chatId}/messages` (제안) | 이전 메시지 더 불러오기 | 채팅방 참여자(RLS) | Server Action |
| CHAT-API-05 | POST | `/api/chat/{chatId}/messages` (제안) | 1:1 메시지 전송 | 채팅방 참여자 | Server Action |
| CHAT-API-06 | POST | `/api/chat/{chatId}/messages/lookup` (제안) | 전송된 내 메시지 확인 | 채팅방 참여자(RLS) | Server Action |
| CHAT-API-07 | POST | `/api/chat` (제안) | 채팅방 생성(또는 재사용) + 첫 메시지 전송 | 로그인 사용자 | Server Action |
| CHAT-API-08 | POST | `/api/chat/{chatId}/read` (제안) | 1:1 채팅 읽음 처리 | 로그인 사용자(참여 검사 없음) | Server Action |
| CHAT-API-09 | POST | `/api/chat/{chatId}/leave` (제안) | 1:1 채팅방 나가기 | 채팅방 참여자 | Server Action |
| CHAT-API-10 | GET | `/api/users/{partnerId}/suspended` (제안) | 상대 정지 여부 | 로그인 사용자 | Server Action (미사용) |
| CHAT-API-11 | GET | `/api/users/{partnerId}/blocked` (제안) | 상대와 차단 관계 여부 | 로그인 사용자 | Server Action |
| CHAT-API-12 | GET | `/api/users/{partnerId}/block-state` (제안) | 차단 상태(양방향/내가 차단) | 로그인 사용자 | Server Action |
| CHAT-API-13 | GET | `/api/meetups` (제안) | 진행 중 모임 목록 | 공개 | Server Action |
| CHAT-API-14 | GET | `/api/me/meetups/joined` (제안) | 내가 참여 중인 모임 ID 목록 | 로그인 사용자 | Server Action |
| CHAT-API-15 | GET | `/api/meetups/{postId}` (제안) | 모임 상세 + 참여자 | 공개 | Server Action |
| CHAT-API-16 | GET | `/api/meetups/by-token/{token}` (제안) | 암호화 토큰으로 모임 조회 | 공개 | Server Action |
| CHAT-API-17 | POST | `/api/meetups` (제안) | 모임 생성 | 로그인 사용자 | Server Action |
| CHAT-API-18 | GET | `/api/meetups/{postId}/my-status` (제안) | 내 참여 상태 | 로그인 사용자 | Server Action |
| CHAT-API-19 | POST | `/api/meetups/{postId}/join` (제안) | 모임 참여 | 로그인 사용자 | Server Action |
| CHAT-API-20 | DELETE | `/api/meetups/{postId}/join` (제안) | 모임 참여 취소 | 로그인 사용자 | Server Action |
| CHAT-API-21 | POST | `/api/meetups/{postId}/end` (제안) | 호스트 모임 종료 | 모임 호스트 | Server Action |
| CHAT-API-22 | GET | `/api/admin/meetups` (제안) | 관리자 모임 목록 | admin | Server Action |
| CHAT-API-23 | POST | `/api/admin/meetups/{postId}/force-end` (제안) | 관리자 강제 종료 | admin | Server Action |
| CHAT-API-24 | GET | `/api/meetups/{postId}/room` (제안) | 모임 단체채팅방 조회 | 채팅방 참여자(RLS) | Server Action |
| CHAT-API-25 | GET | `/api/meetups/{postId}/members` (제안) | 단체채팅 멤버 목록 | 공개 | Server Action |
| CHAT-API-26 | GET | `/api/me/meetup-rooms` (제안) | 내 단체채팅방 목록 | 로그인 사용자 | Server Action |
| CHAT-API-27 | GET | `/api/meetup-rooms/{roomId}/messages` (제안) | 단체채팅 메시지 조회 | 채팅방 참여자(RLS) | Server Action |
| CHAT-API-28 | POST | `/api/meetup-rooms/{roomId}/messages` (제안) | 단체채팅 메시지 전송 | 채팅방 참여자(RLS) | Server Action |
| CHAT-API-29 | POST | `/api/meetup-rooms/{roomId}/messages/lookup` (제안) | 전송된 내 단체 메시지 확인 | 채팅방 참여자(RLS) | Server Action |
| CHAT-API-30 | POST | `/api/meetup-rooms/{roomId}/read` (제안) | 단체채팅 읽음 처리 | 로그인 사용자 | Server Action |
| CHAT-API-31 | GET | `/api/meetup-rooms/{roomId}/read` (제안) | 내 마지막 읽은 시각 | 로그인 사용자 | Server Action |
| CHAT-API-32 | GET | `/api/meetup-rooms/{roomId}/blocks` (제안) | 방 기준 차단 ID 목록 | 로그인 사용자(RLS) | Server Action |
| CHAT-API-33 | POST | `/api/meetup-rooms/{roomId}/blocks` (제안) | 방 안에서 멤버 차단 | 로그인 사용자 | Server Action |
| CHAT-API-34 | DELETE | `/api/meetup-rooms/{roomId}/blocks/{blockedId}` (제안) | 방 안 차단 해제 | 로그인 사용자 | Server Action |

공통 사항
- "세션 클라이언트" = `src/utils/supabase/server.ts`의 `createClient()` (`@supabase/ssr` + `cookies()`, RLS 적용). "admin 클라이언트" = `src/utils/supabase/admin.ts`의 `createAdminClient()` 또는 라우트 내부 `createClient(url, SUPABASE_SECRET_KEY)` (RLS 우회).
- 사용자 식별: `auth.getUser()` → `users.auth_id`로 `users.id` 조회. `src/services/go/*`는 `getSessionUser()`(`react` `cache()`로 요청 단위 메모이즈)를 쓴다.
- 1:1 채팅 서비스 함수: `src/services/chat/message.ts`(`getMessageList`, `postMessage`), `src/services/chat/chat.ts`(`getChatList`), `src/services/chat/block.ts`(`isBlockedPair`, `hasBlockedUser` — 둘 다 admin 클라이언트).
- ID 토큰: `src/utils/idCipher.ts` AES-256-GCM(`ID_ENCRYPTION_SECRET`, 64자 hex), AAD = 도메인 문자열(`chat`/`user`/`post`), base64url(`iv(12)|tag(16)|ciphertext`). Node 서버도 같은 키·형식을 써야 기존 토큰과 호환된다.
- Server Action 오류: 현재는 `throw new Error("<코드 또는 문장>")`. 클라이언트 일부는 `e.message`로 분기한다(`REENTRY_FORBIDDEN`, `CANCEL_AFTER_START`, 전송 실패 문구). Node 서버는 아래 각 표의 상태 코드 + `{ "error": "<같은 문자열>" }`로 돌려준다.
- 이 도메인에서 `revalidatePath`/`revalidateTag`/`redirect()`/`after()`/`next-intl`은 쓰지 않는다.
- **Supabase Realtime은 Node 서버 범위가 아니다.** 아래 구독·직접 쓰기는 브라우저 ↔ Supabase로 그대로 남는다.

| 클라이언트 훅 | 채널 | 구독/호출 대상 |
| --- | --- | --- |
| `useChatRoomRealtime` | `chat-room-{chatId}` | `messages` INSERT/UPDATE(`chat_id=eq`), `transactions` UPDATE(`chat_id=eq`), Presence(온라인 표시). 직접 쓰기: 수신 메시지 `messages.is_read=true` UPDATE, RPC `set_chat_active` |
| `useChatListRealtime` | `chat-list-user1-{id}`, `chat-list-user2-{id}` | `chats` INSERT/UPDATE(`user_id_1=eq` / `user_id_2=eq`) → CHAT-API-02 재호출 |
| `useGroupChatRealtime` | `meetup-chat-room-{roomId}` | `meetup_chat_messages` INSERT(`room_id=eq`), 발신자 프로필은 `public_profiles` 직접 조회 |
| `useGroupRoomsRealtime` | `my-group-rooms` | `meetup_chat_messages` INSERT(필터 없음, RLS로 멤버 방만 수신) → 400ms 디바운스 후 CHAT-API-26 재호출 |
| `useLiveMeetups` | `live-meetups` | `meetups`, `meetup_participants` 모든 이벤트 |

Realtime publication: `meetups`, `meetup_participants`(`20260623000000`), `meetup_chat_messages`(`20260624000000`), `meetup_chat_rooms`(`20260625000000`, DELETE 반영용). `chats`/`messages`/`transactions`는 클라이언트가 구독하지만 publication 등록 마이그레이션은 저장소에 없다(대시보드 설정으로 추정, [NEEDS CLARIFICATION: chats/messages/transactions publication 등록 위치]).

---

## 1:1 채팅

<a id="chat-api-01-get-apichatid"></a>
### CHAT-API-01 `GET /api/chat/{id}` — 1:1 채팅방 조회
- **현재 구현**: Route Handler `src/app/api/chat/[id]/route.ts`
- **권한**: 채팅방 참여자 (코드에 참여자 검사 없음, `chats` RLS가 비참여자 행을 숨겨 404)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `id` | string | Y | 암호화 chat 토큰 또는 양의 정수 chat id (`resolveChatId`: 복호화 우선, 실패 시 정수 해석) |

- **응답**: `200`
```json
{
  "messages": [{ "id": 1, "content": "", "sender_id": 1, "chat_id": 1, "post_id": 1, "is_read": false, "type": "text", "created_at": "", "transaction_id": null,
                 "sender": { "id": 1, "name": "", "avatar_url": null, "created_at": "" }, "transaction": null }],
  "currentUser": { "id": 1, "name": "", "avatar_url": null, "created_at": "" },
  "chatId": 1,
  "chatIdToken": "base64url",
  "postId": 1,
  "partner": { "id": 2, "name": "", "avatar_url": null, "created_at": "", "id_token": "base64url" },
  "postTitle": "", "postType": "used_goods", "sellerId": 2, "postPrice": 1000,
  "isReserved": false, "isSold": false
}
```
  - `messages`: 최신 50개를 오래된 순으로. `type="payment"`이고 `transaction_id`가 있으면 `transactions` 행 전체를 `transaction`에 붙인다.
  - `postPrice`: `post_type`이 `used_goods`면 `used_goods[0].price`, `rental`이면 `rentals[0].price`, 그 외 `null`.
  - `partner`: 내가 `user_id_1`이면 `user2`, 아니면 `user1`(`users` 테이블 조인) + `id_token`.
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 `{ "error": "Unauthorized" }` |
| 404 | `users` 행 없음 / 토큰·id 해석 실패 / `chats` 조회 실패(비참여자 포함) `{ "error": "not found" }` |
| 500 | `getMessageList` 오류 시 throw (미처리) |

- **데이터**: 세션 클라이언트. `users`(본인), `chats` + `users`(FK `chats_user_id_1_fkey`/`_2_fkey`) + `posts(title, post_type, user_id, is_reserved, is_sold, used_goods(price), rentals(price))`, `messages` + `public_profiles`(sender), `transactions`.
- **부수 효과**: 없음 (읽음 처리는 CHAT-API-08 별도).
- **Node 전환 메모**: `NextResponse.json` → JSON 응답. 쿠키 세션 → `Authorization: Bearer` JWT 검증 후 사용자 토큰 Supabase 클라이언트로 조회(RLS 유지가 곧 권한 검사). `chats`와 메시지 조회는 병렬(`Promise.all`) 유지.

<a id="chat-api-02-get-apichatlist"></a>
### CHAT-API-02 `GET /api/chat/list` — 내 1:1 채팅 목록
- **현재 구현**: Route Handler `src/app/api/chat/list/route.ts` → `getChatList`
- **권한**: 로그인 사용자
- **요청**: 없음
- **응답**: `200`
```json
{
  "chatList": [{ "id": 1, "user_id_1": 1, "user_id_2": 2, "post_id": 1, "last_message_at": "", "last_message_content": "",
                 "user_id_1_unread": 0, "user_id_2_unread": 3, "user_id_1_left": false, "user_id_2_left": false, "...": "chats.*",
                 "user1": { "id": 1, "name": "", "avatar_url": null, "created_at": "" },
                 "user2": { "id": 2, "name": "", "avatar_url": null, "created_at": "" },
                 "posts": { "title": "", "post_type": "" }, "id_token": "base64url" }],
  "currentUserId": 1
}
```
  - `user_id_1 = me OR user_id_2 = me`, `last_message_at` 내림차순, 내 쪽 `*_left`가 true인 방 제외. 페이지네이션 없음.
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 `{ "error": "unauthorized" }` |
| 404 | `users` 행 없음 `{ "error": "not found" }` |
| 500 | 조회 오류 throw (미처리) |

- **데이터**: `users`, `chats` + `public_profiles`(user1/user2) + `posts(title, post_type)`. `getChatList`는 세션 클라이언트를 내부에서 새로 만든다.
- **부수 효과**: 없음.
- **Node 전환 메모**: 위와 동일. 클라이언트는 `chats` Realtime 이벤트마다 이 API를 다시 부른다(호출 빈도 고려).

<a id="chat-api-03-post-apiaichat"></a>
### CHAT-API-03 `POST /api/ai/chat` — AI 챗봇 응답(SSE 스트리밍)
- **현재 구현**: Route Handler `src/app/api/ai/chat/route.ts`, 지식 베이스 `src/app/api/ai/chat/knowledge.md`
- **권한**: 공개 (인증 없음, IP 기준 요청 한도)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| header | `x-forwarded-for` / `x-real-ip` | string | N | IP 식별. `x-forwarded-for` 첫 값 → `x-real-ip` → `"unknown"` |
| body | `messages` | `{ role: "user" \| "assistant", content: string }[]` | Y | 전체 대화 이력. 서버는 마지막 10개만 사용. 형식·길이 검증 없음 |

- **응답**: `200`, `Content-Type: text/event-stream`, `Cache-Control: no-cache`, `Connection: keep-alive`
```text
data: {"delta":"안녕하세요"}

data: {"delta":", 무엇을"}

data: [DONE]

```
  - 이벤트는 `data: <JSON>\n\n` 한 종류뿐, 끝은 `data: [DONE]\n\n` 후 스트림 종료.
  - LLM이 최종 실패하면 상태 코드는 200 그대로, `{"delta":"죄송합니다, 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요."}` 1건 + `[DONE]`.
  - 클라이언트(`Chatbot.tsx`)는 읽은 청크를 `\n\n`으로 나눠 `data: ` 줄만 JSON 파싱한다(청크 경계에 걸친 이벤트는 처리하지 않음). `res.ok`가 아니면 i18n 오류 문구를 보여준다.
- **오류**:

| status | 조건 |
| --- | --- |
| 429 | 최근 60초 동안 같은 IP의 `ai_chat` 이벤트 ≥ 10 `{ "error": "rate_limit" }` |
| 500 | 본문 JSON 파싱 실패 또는 `messages`가 배열이 아님(미처리 예외). 이 경우에도 요청 한도 이벤트는 이미 기록됨 |

- **데이터**:
  - `rate_limit_events`(scope=`ai_chat`, identifier=IP): 윈도우 밖 행 DELETE → count(`gte created_at`) → INSERT. admin 클라이언트(`SUPABASE_SECRET_KEY`). RLS 정책 없음(서비스 롤 전용).
  - 시스템 프롬프트: `knowledge.md`를 **모듈 로드 시** `fs.readFileSync(process.cwd()+"/src/app/api/ai/chat/knowledge.md")`로 읽어 `## ` 단위로 분할. `preamble`(첫 `## ` 앞) + 항상 포함 섹션(`서비스 소개`, `챗봇 운영 지침`, `고객센터 안내`) + 관련 섹션 상위 3개를 `\n\n---\n\n`로 연결.
  - 관련 섹션 선택: 마지막 user 메시지를 소문자화 → 공백 분리 → 길이 2 이상 단어 → 섹션 `title+content`에 포함된 단어 수로 점수, 0점 제외, 내림차순 3개.
  - 외부 LLM (순서대로 폴백):
    1. Google Gemini `gemini-2.5-flash` (`@google/generative-ai`, `GEMINI_API_KEY`), `systemInstruction`=시스템 프롬프트, 이력은 `assistant→model` 변환 후 첫 `user` 이전 항목 제거, 마지막 메시지를 `sendMessageStream`. 시작 실패 시 메시지에 `503`/`429` 포함이면 1.5초·3초 대기 후 최대 3회 시도, 그 외 오류는 즉시 폴백.
    2. Groq `llama-3.3-70b-versatile` (OpenAI SDK, `https://api.groq.com/openai/v1`, `GROQ_API_KEY`)
    3. Cerebras `llama-3.3-70b` (OpenAI SDK, `https://api.cerebras.ai/v1`, `CEREBRAS_API_KEY`) — Groq **스트림 생성**이 실패할 때만.
    - Groq/Cerebras는 시스템 프롬프트 앞에 언어 가드 문구(`LLAMA_LANGUAGE_GUARD`: 한국어 전용 응답, 영어/필리핀어 입력 시 해당 언어)를 붙인다.
    - 스트리밍 **도중** 오류는 폴백하지 않고 사과 문구를 보낸 뒤 종료.
- **부수 효과**: 요청 1건마다 `rate_limit_events` 1행 INSERT(429 응답 시는 INSERT 없음). 백스톱 pg_cron `rate-limit-events-cleanup`(매시 정각, `ai_chat`은 60초 지난 행 삭제). 대화 이력은 서버에 저장하지 않는다.
- **Node 전환 메모**:
  - `ReadableStream` + `Response` → Node에서 `res.writeHead(200, {text/event-stream...})` 후 이벤트마다 `res.write("data: ...\n\n")`, 끝에 `[DONE]` + `res.end()`. 프록시(ALB/CloudFront/Nginx) 버퍼링 비활성화 필요. 클라이언트 파서가 청크 경계를 처리하지 않으므로 이벤트 1개를 한 번의 write로 보낸다.
  - LLM 응답 대기·스트리밍이 길어 함수 실행 시간 과금이 커지는 지점이므로 Vercel Functions에서 옮길 1순위 후보.
  - `knowledge.md`는 Node 서버 배포물에 포함하고 경로를 설정값으로 둔다.
  - IP: AWS 로드밸런서 뒤에서는 `x-forwarded-for` 신뢰 홉 설정을 맞춘다(현재는 첫 값을 그대로 신뢰).
  - 요청 한도 확인(삭제→count→insert)은 원자적이지 않아 동시 요청 시 10건을 약간 넘을 수 있다(현재 동작).

<a id="chat-api-04-get-apichatchatidmessages"></a>
### CHAT-API-04 `GET /api/chat/{chatId}/messages` (제안) — 이전 메시지 더 불러오기
- **현재 구현**: Server Action `loadMoreMessagesAction(chatId, before)` in `src/components/common/chat/room/actions.ts`
- **권한**: 채팅방 참여자 (코드에 인증 검사 없음, `messages` RLS로 제한 — 비로그인/비참여자는 빈 배열)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `chatId` | number | Y | 숫자 chat id |
| query | `before` | ISO string | Y | 이 시각보다 이전(`lt created_at`) 메시지 |

- **응답**: `200` — CHAT-API-01의 `messages`와 같은 형식의 배열(최대 50개, 오래된 순, payment 메시지에 `transaction` 첨부).
- **오류**:

| status | 조건 |
| --- | --- |
| 500 | 조회 오류(`throw new Error(error.message)`) |

- **데이터**: `messages` + `public_profiles`, `transactions`.
- **부수 효과**: 없음.
- **Node 전환 메모**: 인증 미검사지만 RLS가 막고 있음. Node에서는 JWT 필수(401)로 명시한다.

<a id="chat-api-05-post-apichatchatidmessages"></a>
### CHAT-API-05 `POST /api/chat/{chatId}/messages` (제안) — 1:1 메시지 전송
- **현재 구현**: Server Action `sendMessageAction({ chatId, postId, content })` in `src/components/common/chat/room/actions.ts`
- **권한**: 채팅방 참여자 (`chats` 조회가 RLS로 막히면 404, `messages` INSERT RLS: `sender_id = my_user_id()` AND 참여자)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `chatId` | number | Y | |
| body | `postId` | number | Y | `messages.post_id`로 저장. `chats.post_id`와 일치 검사 없음 |
| body | `content` | string | Y | 길이·빈 값·금칙어 검사 없음 |

- **응답**: `201`(현재는 Action 반환값) — 삽입된 `messages` 행(`select()` 전체 컬럼, sender 조인 없음)
```json
{ "id": 10, "chat_id": 1, "sender_id": 1, "post_id": 1, "content": "", "is_read": false, "type": "text", "transaction_id": null, "created_at": "" }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 (`Unauthorized`) |
| 404 | `users` 행 없음(`사용자를 찾을 수 없습니다.`) / `chats` 없음·비참여자(`채팅을 찾을 수 없습니다.`) |
| 403 | 상대 `suspended_until` > 현재(`정지된 사용자입니다.`) |
| 403 | 양방향 중 하나라도 `user_blocks` 존재(`차단된 사용자와는 메시지를 주고받을 수 없습니다.`) |
| 500 | `messages` INSERT 실패(RLS 포함) |

- **데이터**: `users`(본인, 상대 `suspended_until`), `chats`, `user_blocks`(admin 클라이언트), `messages` INSERT, RPC `increment_unread(p_chat_id, p_for_user1)`(SECURITY DEFINER), `chats` UPDATE(`last_message_at`, `last_message_content`, `*_left`).
- **부수 효과** (순서대로, 트랜잭션 아님):
  1. `messages` INSERT(`type="text"`, `is_read=false`) → 트리거 `trg_update_last_message_at`이 `chats.last_message_at = NEW.created_at`
  2. `chats.user_id_1` 재조회 후 수신자 쪽 unread +1 (`increment_unread`)
  3. `chats.last_message_at=now()`, `last_message_content=content` UPDATE
  4. `user_id_1_left`/`user_id_2_left` 중 true인 쪽을 false로 되돌림(나간 방 부활)
  5. 상대 화면 반영은 Realtime(`messages` INSERT, `chats` UPDATE). 알림(`common_notifications`)은 만들지 않음
- **Node 전환 메모**: 단계 1~4를 하나의 RPC 또는 DB 트랜잭션으로 묶는 것을 권장(현재는 중간 실패 시 unread/미리보기 불일치 가능). 응답 유실 시 클라이언트가 CHAT-API-06으로 재확인하므로 형식 유지.

<a id="chat-api-06-post-apichatchatidmessageslookup"></a>
### CHAT-API-06 `POST /api/chat/{chatId}/messages/lookup` (제안) — 전송된 내 메시지 확인
- **현재 구현**: Server Action `findSavedMessageAction({ chatId, content, since, excludeIds })` in `src/components/common/chat/room/actions.ts`
- **권한**: 채팅방 참여자(RLS). 비로그인/`users` 없음이면 `null`
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `chatId` | number | Y | |
| body | `content` | string | Y | 정확히 일치 비교 |
| body | `since` | ISO string | Y | `gte created_at` |
| body | `excludeIds` | number[] | Y | 화면에 이미 있는 같은 내용의 내 메시지 id(제외) |

- **응답**: `200` — `{ "id": 10 }` 또는 `null` (`sender_id = me`, `type="text"`, 조건 일치 중 가장 이른 1건)
- **오류**: 없음(조회 오류도 `null`).
- **데이터**: `messages` SELECT.
- **부수 효과**: 없음 (읽기 전용).
- **Node 전환 메모**: `excludeIds`를 문자열 보간(`not id in (...)`)으로 넣고 있으므로 Node에서는 숫자 배열 검증 후 사용. 본문에 `content`가 들어가므로 GET 대신 POST 제안.

<a id="chat-api-07-post-apichat"></a>
### CHAT-API-07 `POST /api/chat` (제안) — 채팅방 생성(또는 재사용) + 첫 메시지 전송
- **현재 구현**: Server Action `createChatAndSendAction({ partnerUserId, postId, content })` in `src/components/common/chat/room/actions.ts`
- **권한**: 로그인 사용자 (`chats` INSERT RLS: 본인이 참여자)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `partnerUserId` | number | Y | 상대 `users.id`. 자기 자신 여부 검사 없음 |
| body | `postId` | number | Y | 관련 게시글 |
| body | `content` | string | Y | 첫 메시지 |

- **응답**: `201`
```json
{ "chatId": 1, "message": { "id": 10, "chat_id": 1, "sender_id": 1, "post_id": 1, "content": "", "is_read": false, "type": "text", "transaction_id": null, "created_at": "" } }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 (`Unauthorized`) |
| 404 | `users` 행 없음 (`사용자를 찾을 수 없습니다.`) |
| 403 | 양방향 차단 (`차단된 사용자와는 메시지를 주고받을 수 없습니다.`) |
| 500 | `chats` INSERT 실패(`error.message`), 메시지 INSERT 실패 |

- **데이터**: `users`, `user_blocks`(admin), `chats` SELECT(두 사용자 순서 무관 + `post_id` 일치, `maybeSingle`) / INSERT(`user_id_1=me`, `user_id_2=partner`, `post_id`), 이후 CHAT-API-05의 `postMessage`와 동일.
- **부수 효과**: CHAT-API-05 1~3과 동일(나간 상태 복구 단계는 없음). 상대 정지 여부는 검사하지 않음.
- **Node 전환 메모**: `(user pair, post_id)` 유니크 제약이 없어 동시 요청 시 방이 중복 생성될 수 있다([NEEDS CLARIFICATION: chats에 (user_id_1,user_id_2,post_id) 유니크 제약 존재 여부]). 같은 쌍에 기존 방이 2개 이상이면 `maybeSingle()`이 오류를 내고 `existing=null`로 새 방을 만든다.

<a id="chat-api-08-post-apichatchatidread"></a>
### CHAT-API-08 `POST /api/chat/{chatId}/read` (제안) — 1:1 채팅 읽음 처리
- **현재 구현**: Server Action `markChatReadAction(chatId)` in `src/components/common/chat/room/actions.ts`
- **권한**: 로그인 사용자 (비로그인/`users` 없음이면 아무것도 하지 않고 반환). **채팅방 참여 여부 검사 없음**
- **요청**: path `chatId` (number, 필수)
- **응답**: `204` (현재 반환값 없음)
- **오류**: 없음(RPC 오류 무시).
- **데이터**: RPC `mark_chat_read(p_chat_id, p_user_id)` — SECURITY DEFINER: 해당 방의 `sender_id <> 나` 메시지 `is_read=true`, 내 슬롯 unread 0.
- **부수 효과**: `messages` UPDATE → Realtime으로 상대 화면의 읽음 표시 갱신, `chats` UPDATE → 목록 배지 갱신.
- **Node 전환 메모**: RPC가 RLS를 우회하므로 참여자가 아닌 방 id를 넘겨도 그 방 메시지가 읽음 처리된다. Node에서는 RPC 호출 전 `chats` 참여자 확인을 추가할 것을 권장.

<a id="chat-api-09-post-apichatchatidleave"></a>
### CHAT-API-09 `POST /api/chat/{chatId}/leave` (제안) — 1:1 채팅방 나가기
- **현재 구현**: Server Action `leaveChatAction(chatId)` in `src/components/common/chat/room/leaveChatAction.ts`
- **권한**: 채팅방 참여자 (`chats` RLS)
- **요청**: path `chatId` (number, 필수)
- **응답**: `204`
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 (`Unauthorized`) |
| 404 | `users` 없음(`유저를 찾을 수 없습니다.`) / `chats` 없음·비참여자(`채팅을 찾을 수 없습니다.`) |

- **데이터**: `chats` SELECT(`user_id_1`), UPDATE(`user_id_1_left=true` 또는 `user_id_2_left=true`). UPDATE 오류는 무시.
- **부수 효과**: 내 목록(CHAT-API-02)에서 제외. 메시지·방은 삭제하지 않음. 상대가 메시지를 보내면 CHAT-API-05가 다시 `false`로 되돌림. 시스템 메시지 없음.
- **Node 전환 메모**: 내가 `user_id_1`이 아니면 `user_id_2`로 간주(RLS가 비참여자를 막기 때문에 성립). Node에서 서비스 롤로 바꾸면 명시적 참여자 검사가 필요.

<a id="chat-api-10-get-apiuserspartneridsuspended"></a>
### CHAT-API-10 `GET /api/users/{partnerId}/suspended` (제안) — 상대 정지 여부
- **현재 구현**: Server Action `checkUserSuspendedAction(partnerId)` in `src/components/common/chat/room/actions.ts` — 저장소 내 호출처 없음
- **권한**: 로그인 사용자 (`users` RLS "인증된 사용자 전체 조회"; 인증 검사 코드는 없음)
- **요청**: path `partnerId` (number, 필수)
- **응답**: `200` — `true` | `false` (`suspended_until`이 현재보다 미래면 true)
- **오류**: 없음(행 없으면 false).
- **데이터**: `users.suspended_until`.
- **부수 효과**: 없음.
- **Node 전환 메모**: 미사용이므로 이전 대상에서 제외 가능([NEEDS CLARIFICATION: 삭제 여부]).

<a id="chat-api-11-get-apiuserspartneridblocked"></a>
### CHAT-API-11 `GET /api/users/{partnerId}/blocked` (제안) — 상대와 차단 관계 여부
- **현재 구현**: Server Action `checkBlockedAction(partnerId)` in `src/components/common/chat/features/block/blockActions.ts` (게시글 상세 `JobAuthorInfo`/`RentSellerInfo`/`UsedGoodsDetail`에서 채팅 시작 전 호출)
- **권한**: 로그인 사용자 (비로그인이면 `false`)
- **요청**: path `partnerId` (number, 필수)
- **응답**: `200` — `true` | `false` (나→상대 또는 상대→나 `user_blocks` 존재)
- **오류**: 없음.
- **데이터**: `users`, `user_blocks`(admin 클라이언트 — 상대가 나를 차단한 행도 보려면 RLS 우회 필요).
- **부수 효과**: 없음.
- **Node 전환 메모**: 서비스 롤 키 사용 유지. 차단 생성/해제 API는 AUTH 도메인(AUTH-API-14/15).

<a id="chat-api-12-get-apiuserspartneridblock-state"></a>
### CHAT-API-12 `GET /api/users/{partnerId}/block-state` (제안) — 차단 상태
- **현재 구현**: Server Action `getBlockStateAction(partnerId)` in `src/components/common/chat/features/block/blockActions.ts`
- **권한**: 로그인 사용자 (비로그인이면 둘 다 false)
- **요청**: path `partnerId` (number, 필수)
- **응답**: `200`
```json
{ "blocked": true, "iBlocked": false }
```
  `blocked`: 양방향 중 하나라도 차단, `iBlocked`: 내가 상대를 차단.
- **오류**: 없음.
- **데이터**: `users`, `user_blocks`(admin, 두 조회 병렬).
- **부수 효과**: 없음.
- **Node 전환 메모**: CHAT-API-11과 합쳐도 됨(현재 클라이언트 호출처가 달라 분리 유지).

---

## Kanto GO 번개모임

<a id="chat-api-13-get-apimeetups"></a>
### CHAT-API-13 `GET /api/meetups` (제안) — 진행 중 모임 목록
- **현재 구현**: Server Action `getActiveMeetups(range?)` in `src/services/go/go.ts` → `queryActiveMeetups` (`src/services/go/activeMeetups.ts`). 호출처: `/go` 페이지(서버), `MeetupCarousel`, `useLiveMeetups`
- **권한**: 공개 (`meetups`/`meetup_participants` SELECT `true`, `posts` 활성 글 공개, `public_profiles` anon 허용)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| query | `offset` | number | N | `range` 사용 시 시작 위치 |
| query | `limit` | number | N | `range` 사용 시 개수. 둘 다 없으면 전체 |

- **응답**: `200` — `Meetup[]`
```json
[{ "post_id": 1, "topic": "food", "start_at": "", "end_at": "", "location_lat": 14.5, "location_lng": 121.0,
   "location_address": "", "location_detail": null, "description": "", "max_participants": 6,
   "title": "", "host_id": 1, "host_name": "", "status": "active", "participant_count": 2, "id_token": "base64url" }]
```
  조건: `end_at > now`, `posts.status='active'`, `start_at` 오름차순. `participant_count` = `status='joined'` 수(호스트 제외). `host_name` 없으면 `"알 수 없음"`.
- **오류**: `500` 조회 오류.
- **데이터**: `meetups` + `posts!inner(title, user_id, status, created_at, public_profiles(name))` + `meetup_participants(status)`.
- **부수 효과**: 없음.
- **Node 전환 메모**: 메인 페이지(ISR)는 같은 쿼리를 공개 클라이언트로 Next에서 직접 실행하므로 Next에 남는다. 이 API는 인증 없이 호출 가능하게 둔다.

<a id="chat-api-14-get-apimemeetupsjoined"></a>
### CHAT-API-14 `GET /api/me/meetups/joined` (제안) — 내가 참여 중인 모임 ID 목록
- **현재 구현**: Server Action `getMyJoinedMeetupIds()` in `src/services/go/go.ts`
- **권한**: 로그인 사용자 (비로그인이면 `[]`)
- **요청**: 없음
- **응답**: `200` — `number[]` (`meetup_participants.status='joined'`인 `meetup_post_id`, 종료 여부 무관, 호스트 모임 미포함)
- **오류**: 없음(조회 오류 시 `[]`).
- **데이터**: `meetup_participants`.
- **부수 효과**: 없음.
- **Node 전환 메모**: `getSessionUser()`(`react cache`) → 요청 단위 사용자 조회.

<a id="chat-api-15-get-apimeetupspostid"></a>
### CHAT-API-15 `GET /api/meetups/{postId}` (제안) — 모임 상세 + 참여자
- **현재 구현**: Server Action `getMeetupDetail(postId)` in `src/services/go/go.ts` (호출처 `MeetupDetailPanel`, 내부적으로 CHAT-API-16/25가 재사용)
- **권한**: 공개 (단 `posts` RLS상 `status='inactive'` 모임은 호스트 본인 외에는 `posts!inner`가 비어 오류)
- **요청**: path `postId` (number, 필수)
- **응답**: `200`
```json
{
  "meetup": { "...": "CHAT-API-13 Meetup 형식", "participant_count": 2, "id_token": "base64url" },
  "participants": [{ "id": 1, "meetup_post_id": 1, "user_id": 2, "joined_at": "", "status": "joined",
                     "display_name": "", "avatar_url": null, "is_deleted": false }]
}
```
  `participants`는 `status='joined'`만. `is_deleted` = `public_profiles.deleted_at` 존재.
- **오류**:

| status | 조건 |
| --- | --- |
| 404 | `meetups` 단건 조회 실패(없음 또는 RLS로 posts 숨김) — 현재는 Supabase 오류 그대로 throw |
| 500 | 참여자 조회 오류 |

- **데이터**: `meetups` + `posts!inner(title, user_id, status, public_profiles(name))`, `meetup_participants` + `public_profiles(name, avatar_url, deleted_at)` (병렬).
- **부수 효과**: 없음.
- **Node 전환 메모**: 현재 오류 구분 없이 throw하므로 Node에서는 `PGRST116`(행 없음)을 404로 매핑.

<a id="chat-api-16-get-apimeetupsby-tokentoken"></a>
### CHAT-API-16 `GET /api/meetups/by-token/{token}` (제안) — 암호화 토큰으로 모임 조회
- **현재 구현**: Server Action `getMeetupByToken(token)` in `src/services/go/go.ts` (딥링크용, `GoClient`)
- **권한**: 공개
- **요청**: path `token` (string, 필수) — `decryptPostId`(도메인 `post`)
- **응답**: `200` — CHAT-API-15의 `meetup` 객체, 또는 `null`(복호화 실패·조회 실패)
- **오류**: 없음(모든 실패를 `null`로). Node에서는 `404` 권장.
- **데이터**: CHAT-API-15와 동일.
- **부수 효과**: 없음.
- **Node 전환 메모**: `ID_ENCRYPTION_SECRET` 공유 필수.

<a id="chat-api-17-post-apimeetups"></a>
### CHAT-API-17 `POST /api/meetups` (제안) — 모임 생성
- **현재 구현**: Server Action `createMeetup(input)` in `src/services/go/go.ts` (`MeetupCreateModal`, `GoMapClient`)
- **권한**: 로그인 사용자 (`posts` INSERT RLS `user_id = my_user_id()`, `meetups` INSERT RLS 호스트)
- **요청** (body, `CreateMeetupInput`):

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `title` | string | Y | `posts.title` |
| body | `topic` | string | Y | `meetupTopics` 키 (`src/constants/meetupTopics`) |
| body | `description` | string | Y | |
| body | `date` | `YYYY-MM-DD` | Y | 마닐라 현지 날짜 |
| body | `startTime` | `HH:mm` | Y | 마닐라 현지 시각 → `${date}T${time}:00+08:00` ISO 변환 |
| body | `endTime` | `HH:mm` | Y | 같은 방식. 시작<종료 검사 없음(자정 넘김 처리 없음) |
| body | `lat`, `lng` | number | Y | 위치 |
| body | `address` | string | Y | 역지오코딩 주소 |
| body | `locationDetail` | string \| null | N | 보정 한 줄 |
| body | `maxParticipants` | number | Y | 서버 범위 검사 없음 (DB 기본 6) |

- **응답**: `201` — 생성된 `postId`(number)
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | `MUST_LOGIN` |
| 500 | `posts` 또는 `meetups` INSERT 오류(Supabase 오류 그대로 throw) |

- **데이터**: `posts` INSERT(`post_type="meetup"`, `status="active"`), `meetups` INSERT, `meetup_chat_rooms` INSERT(admin, `expires_at = end_at + 24h`, `status="active"`).
- **부수 효과**:
  1. `posts` 트리거: `trg_post_count`(작성자 `post_count` +1), `trg_notify_on_new_post`(관심 조건 일치 사용자 알림 — meetup 글에 실제로 해당되는지는 [NEEDS CLARIFICATION: notify_on_new_post의 meetup 처리])
  2. 단체채팅방 생성 실패는 무시(방 없이 모임만 생성됨)
  3. `meetups` INSERT 실패 시 이미 만든 `posts` 행은 남는다(트랜잭션 아님)
  4. Realtime `meetups` INSERT → 지도 핀 갱신(클라이언트)
- **Node 전환 메모**: posts+meetups+room을 하나의 트랜잭션/RPC로 묶는 것을 권장. 입력 검증(시작<종료, 정원 범위)을 Node에 추가할지 [NEEDS CLARIFICATION]. 정지 사용자 차단은 현재 `proxy.ts`의 작성 페이지 진입 차단뿐이며 이 Action에는 없음.

<a id="chat-api-18-get-apimeetupspostidmy-status"></a>
### CHAT-API-18 `GET /api/meetups/{postId}/my-status` (제안) — 내 참여 상태
- **현재 구현**: Server Action `getMyMeetupStatus(meetupPostId)` in `src/services/go/go.ts`
- **권한**: 로그인 사용자 (비로그인이면 `"none"`)
- **요청**: path `postId` (number, 필수)
- **응답**: `200` — `"joined"` | `"cancelled"` | `"none"`
- **오류**: 없음.
- **데이터**: `meetup_participants`.
- **부수 효과**: 없음.
- **Node 전환 메모**: 문자열 단독 응답 대신 `{ "status": "joined" }` 형태로 감쌀지 [NEEDS CLARIFICATION] (공통 규칙은 현재 형식 유지).

<a id="chat-api-19-post-apimeetupspostidjoin"></a>
### CHAT-API-19 `POST /api/meetups/{postId}/join` (제안) — 모임 참여
- **현재 구현**: Server Action `joinMeetup(meetupPostId)` in `src/services/go/go.ts`
- **권한**: 로그인 사용자 (`meetup_participants` INSERT RLS: `user_id` = `auth.uid()`의 `users.id`)
- **요청**: path `postId` (number, 필수)
- **응답**: `204` (이미 `joined`이면 아무것도 하지 않고 성공)
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | `MUST_LOGIN` |
| 409 | 이전에 취소한 기록(`status='cancelled'`) 존재 → `REENTRY_FORBIDDEN` (재참여 금지) |
| 500 | 기존 상태 조회 실패 또는 INSERT 실패 → `JOIN_FAILED` |

- **데이터**: `meetup_participants` SELECT/INSERT(`status="joined"`), `meetups` + `posts!inner(user_id, title)`, `common_notifications` INSERT(admin), `meetup_chat_rooms`/`meetups`/`meetup_chat_messages`(admin, 시스템 메시지).
- **부수 효과**:
  1. 단체채팅 시스템 메시지 `"{이름}님이 참여했습니다."` (`type="system"`, `sender_id`=호스트, admin 클라이언트, 방 없으면 생략, 실패 무시)
  2. 참여자가 호스트가 아니면 호스트에게 알림: `title="새 참여자"`, `body="\"{title}\" 모임에 새 참여자가 합류했습니다!"`, `type="meetup"`, `related_type="meetup"`, `related_id=postId` (실패 무시)
  3. Realtime `meetup_participants` INSERT(지도·정원), `meetup_chat_messages` INSERT(채팅)
- **Node 전환 메모**: 서버에 **정원(`max_participants`) 검사, 모임 종료·시작 여부 검사, 호스트 본인 참여 방지가 없다**(정원은 `MeetupDetailPanel`의 버튼 비활성화로만 막음). Node 구현 시 추가할지 [NEEDS CLARIFICATION]. 알림·시스템 메시지 문구가 한국어 고정(i18n 없음).

<a id="chat-api-20-delete-apimeetupspostidjoin"></a>
### CHAT-API-20 `DELETE /api/meetups/{postId}/join` (제안) — 모임 참여 취소
- **현재 구현**: Server Action `cancelJoin(meetupPostId)` in `src/services/go/go.ts`
- **권한**: 로그인 사용자 (`meetup_participants` UPDATE RLS 본인)
- **요청**: path `postId` (number, 필수)
- **응답**: `204`
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | `MUST_LOGIN` |
| 409 | `meetups.start_at <= now` → `CANCEL_AFTER_START` |
| 500 | UPDATE 오류 → `CANCEL_JOIN_FAILED` |

- **데이터**: `meetups.start_at`, `meetup_participants` UPDATE(`status="cancelled"`), 시스템 메시지(admin).
- **부수 효과**: 시스템 메시지 `"{이름}님이 나갔습니다."`. 취소 후 같은 모임 재참여 불가(CHAT-API-19 409). 단체채팅 멤버십(`is_meetup_chat_member`)에서 빠져 방·메시지 조회 불가.
- **Node 전환 메모**: 참여 기록이 없어도 UPDATE가 0행으로 성공하고 시스템 메시지가 게시된다(현재 동작). 모임이 없으면 시작 시각 검사를 건너뛴다.

<a id="chat-api-21-post-apimeetupspostidend"></a>
### CHAT-API-21 `POST /api/meetups/{postId}/end` (제안) — 호스트 모임 종료
- **현재 구현**: Server Action `hostEndMeetup(postId)` in `src/services/go/go.ts`
- **권한**: 모임 호스트 (`posts.user_id === 세션 사용자`)
- **요청**: path `postId` (number, 필수)
- **응답**: `204`
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | `MUST_LOGIN` |
| 403 | 호스트 아님 → `NOT_HOST` |
| 404 | `posts` 조회 실패(Supabase 오류 throw) |
| 500 | `posts` UPDATE 오류 |

- **데이터**: `posts` UPDATE(`status="inactive"`, 세션 클라이언트), `meetups` UPDATE(`post_id`를 같은 값으로 — 실질 변경 없음), `endRoom`(admin: 시스템 메시지 후 `meetup_chat_rooms` DELETE).
- **부수 효과**:
  1. `meetups` 무변경 UPDATE는 Realtime `meetups` UPDATE 이벤트를 발생시켜 `useLiveMeetups`가 핀을 내리게 하는 용도로 보임(코드 주석 없음, [NEEDS CLARIFICATION: 의도 확인])
  2. 시스템 메시지 `"모임이 종료되었습니다."` INSERT 직후 방 DELETE → `ON DELETE CASCADE`로 메시지·읽음·방 차단 행까지 삭제. 클라이언트는 `meetup_chat_messages` INSERT와 `meetup_chat_rooms` DELETE Realtime을 받는다
  3. 방 종료 실패는 무시
- **Node 전환 메모**: 순서(posts → meetups → room) 유지. 서비스 롤로 바꿀 경우 호스트 검사가 유일한 권한 검사가 된다.

<a id="chat-api-22-get-apiadminmeetups"></a>
### CHAT-API-22 `GET /api/admin/meetups` (제안) — 관리자 모임 목록
- **현재 구현**: Server Action `adminGetMeetups()` in `src/services/go/go.ts` (`/admin/go` 페이지)
- **권한**: admin (`requireAdmin()`: `role` ∈ `admin`, `super_admin`)
- **요청**: 없음 (페이지네이션 없음, 전체)
- **응답**: `200` — `AdminMeetup[]`, `created_at` 내림차순
```json
[{ "...": "Meetup 필드", "status": "active | upcoming | ended", "host_initial": "김",
   "participant_count": 2, "participants": [{ "id": 1, "user_id": 2, "status": "joined", "display_name": "" }],
   "reports": 0, "created_at": "" }]
```
  `status`: `posts.status='inactive'` 또는 `end_at < now` → `ended`, `start_at <= now` → `active`, 그 외 `upcoming`. `reports` = `common_reports`(`target_type='post'`, `target_id=post_id`) 건수.
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | `UNAUTHORIZED` |
| 403 | `FORBIDDEN` |
| 500 | 조회 오류 |

- **데이터**: admin 클라이언트. `meetups` + `posts!inner(title, user_id, status, created_at, users(name))` + `meetup_participants(id, user_id, status, users(name))`, `common_reports`.
- **부수 효과**: 없음.
- **Node 전환 메모**: 관리자 미들웨어로 권한 판정 통합(공통 규칙 3장). 이 목록에는 `id_token`이 없다.

<a id="chat-api-23-post-apiadminmeetupspostidforce-end"></a>
### CHAT-API-23 `POST /api/admin/meetups/{postId}/force-end` (제안) — 관리자 강제 종료
- **현재 구현**: Server Action `adminForceEndMeetup(postId)` in `src/services/go/go.ts`
- **권한**: admin
- **요청**: path `postId` (number, 필수)
- **응답**: `204`
- **오류**: `401` `UNAUTHORIZED`, `403` `FORBIDDEN`, `500` `posts` UPDATE 오류.
- **데이터/부수 효과**: CHAT-API-21과 동일하되 모두 admin 클라이언트, 호스트 검사 없음. 존재하지 않는 `postId`도 0행 UPDATE로 성공. 감사 로그(`audit_logs`) 기록 없음.
- **Node 전환 메모**: 관리자 조치 감사 로그를 남길지 [NEEDS CLARIFICATION].

---

## 모임 단체채팅

멤버십: 호스트(`posts.user_id`) ∪ `meetup_participants.status='joined'`. 판정 함수 `is_meetup_chat_member(room_id, user_id)`(SECURITY DEFINER)를 RLS가 사용한다. 방은 `meetup_chat_rooms` 1모임 1개(`meetup_post_id` UNIQUE), `expires_at = end_at + 24h`.

<a id="chat-api-24-get-apimeetupspostidroom"></a>
### CHAT-API-24 `GET /api/meetups/{postId}/room` (제안) — 모임 단체채팅방 조회
- **현재 구현**: Server Action `getRoomByMeetup(meetupPostId)` in `src/services/go/groupChat.ts`
- **권한**: 채팅방 참여자 (RLS `meetup_chat_rooms - select member`; 비멤버는 `null`)
- **요청**: path `postId` (number, 필수)
- **응답**: `200` — 방 행 또는 `null`
```json
{ "id": 1, "meetup_post_id": 1, "created_at": "", "expires_at": "", "status": "active" }
```
- **오류**: 없음.
- **데이터**: `meetup_chat_rooms` SELECT(세션), 만료 시 DELETE(admin).
- **부수 효과**: `expires_at < now`이면 방을 삭제(lazy delete, 실패 무시)하고 `null`. 백스톱 pg_cron `meetup-chat-cleanup`(매시 정각).
- **Node 전환 메모**: `null` 대신 404로 바꿀지 [NEEDS CLARIFICATION]. 클라이언트(`useGroupRoomData`)는 `null`로 분기한다.

<a id="chat-api-25-get-apimeetupspostidmembers"></a>
### CHAT-API-25 `GET /api/meetups/{postId}/members` (제안) — 단체채팅 멤버 목록
- **현재 구현**: Server Action `getRoomMembers(meetupPostId)` in `src/services/go/groupChat.ts` → `getMeetupDetail`
- **권한**: 공개 (CHAT-API-15와 같은 RLS; 멤버 검사 없음)
- **요청**: path `postId` (number, 필수)
- **응답**: `200` — 첫 항목이 호스트
```json
[
  { "id": 0, "meetup_post_id": 1, "user_id": 1, "id_token": "base64url", "joined_at": "", "status": "joined",
    "display_name": "호스트명", "avatar_url": null, "is_host": true, "is_deleted": false },
  { "id": 5, "meetup_post_id": 1, "user_id": 2, "id_token": "base64url", "joined_at": "", "status": "joined",
    "display_name": "", "avatar_url": null, "is_host": false, "is_deleted": false }
]
```
  호스트 항목은 `id=0`, `joined_at=""`, `avatar_url=null` 고정. 참여자 목록에서 호스트와 같은 `user_id`는 제외.
- **오류**: CHAT-API-15와 동일.
- **데이터**: CHAT-API-15와 동일.
- **부수 효과**: 없음.
- **Node 전환 메모**: 호스트 아바타를 비워 두는 현재 동작 유지 여부 [NEEDS CLARIFICATION].

<a id="chat-api-26-get-apimemeetup-rooms"></a>
### CHAT-API-26 `GET /api/me/meetup-rooms` (제안) — 내 단체채팅방 목록
- **현재 구현**: Server Action `getMyRooms()` in `src/services/go/groupChat.ts` (채팅 위젯 `useGroupRoomsPolling`)
- **권한**: 로그인 사용자 (비로그인이면 `[]`; 방 범위는 RLS 멤버십으로 결정)
- **요청**: 없음
- **응답**: `200` — `MyGroupRoom[]` (방 `created_at` 내림차순)
```json
[{ "room_id": 1, "meetup_post_id": 1, "title": "", "topic": "food", "status": "active",
   "member_count": 3, "last_message_content": "", "last_message_at": "", "unread_count": 2 }]
```
  - 대상: `status='active'` AND `expires_at >= now`.
  - `member_count` = joined 참여자 수 + 1(호스트).
  - `unread_count` = 내가 보내지 않았고 `created_at > meetup_chat_reads.last_read_at`(읽음 기록 없으면 전부)인 메시지 수. 시스템 메시지도 포함(시스템 메시지 `sender_id`=호스트이므로 호스트에게는 제외).
- **오류**: `500` 방 조회 오류.
- **데이터**: `meetup_chat_rooms` + `meetups!inner(topic, posts!inner(title), meetup_participants(status))`, `meetup_chat_reads`, `meetup_chat_messages`(대상 방 전체 메시지, limit 없음), 만료 방 DELETE(admin).
- **부수 효과**: 만료 방 lazy delete(실패 무시).
- **Node 전환 메모**: 미읽음 계산을 위해 방들의 **모든 메시지**를 가져와 JS에서 센다 — Realtime INSERT마다(400ms 디바운스) 호출되므로 메시지가 늘면 비용이 커진다. RPC/집계 쿼리로 옮길 후보.

<a id="chat-api-27-get-apimeetup-roomsroomidmessages"></a>
### CHAT-API-27 `GET /api/meetup-rooms/{roomId}/messages` (제안) — 단체채팅 메시지 조회
- **현재 구현**: Server Action `getRoomMessages(roomId, before?)` in `src/services/go/groupChat.ts`
- **권한**: 채팅방 참여자 (RLS; 인증 검사 코드 없음, 비멤버는 빈 배열)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `roomId` | number | Y | |
| query | `before` | ISO string | N | 있으면 `lt created_at` (커서) |

- **응답**: `200` — 최대 50개, 오래된 순
```json
[{ "id": 1, "room_id": 1, "sender_id": 2, "content": "", "type": "text", "created_at": "",
   "sender": { "id": 2, "name": "", "avatar_url": null, "created_at": "" } }]
```
- **오류**: `500` 조회 오류.
- **데이터**: `meetup_chat_messages` + `public_profiles`(FK `meetup_chat_messages_sender_id_fkey`).
- **부수 효과**: 없음.
- **Node 전환 메모**: 차단한 사용자의 메시지를 서버에서 거르지 않는다(클라이언트가 CHAT-API-32 결과로 숨김). 현재 동작 유지.

<a id="chat-api-28-post-apimeetup-roomsroomidmessages"></a>
### CHAT-API-28 `POST /api/meetup-rooms/{roomId}/messages` (제안) — 단체채팅 메시지 전송
- **현재 구현**: Server Action `postGroupMessage(roomId, content)` in `src/services/go/groupChat.ts`
- **권한**: 채팅방 참여자 (INSERT RLS: `sender_id = my_user_id()` AND 멤버)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `roomId` | number | Y | |
| body | `content` | string | Y | 길이·빈 값 검사 없음 |

- **응답**: `201` — CHAT-API-27 항목 형식(`sender` 포함) 1건
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | `MUST_LOGIN` |
| 403 | RLS 위반(비멤버) — 현재는 Supabase 오류 그대로 throw |
| 500 | 기타 INSERT 오류 |

- **데이터**: `meetup_chat_messages` INSERT(`type="text"`).
- **부수 효과**: Realtime INSERT → 방 화면·위젯 목록 갱신. unread 카운터 컬럼 없음(CHAT-API-26이 계산). 알림 없음. 정지·차단·방 만료 검사 없음.
- **Node 전환 메모**: RLS 오류 코드 `42501`을 403으로 매핑.

<a id="chat-api-29-post-apimeetup-roomsroomidmessageslookup"></a>
### CHAT-API-29 `POST /api/meetup-rooms/{roomId}/messages/lookup` (제안) — 전송된 내 단체 메시지 확인
- **현재 구현**: Server Action `findSavedGroupMessage(roomId, content, since, excludeIds)` in `src/services/go/groupChat.ts`
- **권한**: 채팅방 참여자(RLS). 비로그인이면 `null`
- **요청**: path `roomId`; body `content`(string), `since`(ISO), `excludeIds`(number[]) — 의미는 CHAT-API-06과 동일
- **응답**: `200` — `{ "id": 10, "created_at": "" }` 또는 `null`
- **오류**: 없음.
- **데이터**: `meetup_chat_messages` SELECT.
- **부수 효과**: 없음.
- **Node 전환 메모**: CHAT-API-06과 같은 `excludeIds` 검증 필요.

<a id="chat-api-30-post-apimeetup-roomsroomidread"></a>
### CHAT-API-30 `POST /api/meetup-rooms/{roomId}/read` (제안) — 단체채팅 읽음 처리
- **현재 구현**: Server Action `markRoomRead(roomId)` in `src/services/go/groupChat.ts`
- **권한**: 로그인 사용자 (비로그인이면 무시; RLS `user_id = my_user_id()`, 멤버 검사 없음)
- **요청**: path `roomId` (number, 필수)
- **응답**: `204`
- **오류**: 없음(오류 무시).
- **데이터**: `meetup_chat_reads` UPSERT(`room_id,user_id` 충돌 시 `last_read_at=now()`).
- **부수 효과**: 이후 CHAT-API-26 `unread_count` 감소. Realtime 이벤트 없음(`meetup_chat_reads`는 publication 아님).
- **Node 전환 메모**: 없음.

<a id="chat-api-31-get-apimeetup-roomsroomidread"></a>
### CHAT-API-31 `GET /api/meetup-rooms/{roomId}/read` (제안) — 내 마지막 읽은 시각
- **현재 구현**: Server Action `getRoomLastReadAt(roomId)` in `src/services/go/groupChat.ts`
- **권한**: 로그인 사용자 (비로그인이면 `null`)
- **요청**: path `roomId` (number, 필수)
- **응답**: `200` — ISO string 또는 `null`
- **오류**: 없음.
- **데이터**: `meetup_chat_reads`.
- **부수 효과**: 없음.
- **Node 전환 메모**: 없음.

<a id="chat-api-32-get-apimeetup-roomsroomidblocks"></a>
### CHAT-API-32 `GET /api/meetup-rooms/{roomId}/blocks` (제안) — 방 기준 차단 ID 목록
- **현재 구현**: Server Action `getRoomBlockedIds(roomId, userId)` in `src/services/go/groupChat.ts`
- **권한**: 로그인 사용자 (인증 검사 코드 없음; `userId`는 클라이언트가 넘김. RLS가 `blocker_id = my_user_id()` 행만 보여주므로 다른 사람 id를 넘기면 빈 결과)
- **요청**: path `roomId`; 현재는 인자 `userId`(number)도 받음 — Node에서는 JWT 사용자로 대체하고 파라미터 제거 제안
- **응답**: `200` — `number[]` (전역 `user_blocks.blocked_id` ∪ 이 방 `meetup_chat_blocks.blocked_id`, 중복 제거). 현재 반환형은 `Set<number>`
- **오류**: 없음.
- **데이터**: `user_blocks`, `meetup_chat_blocks` (세션 클라이언트, 병렬).
- **부수 효과**: 없음.
- **Node 전환 메모**: `Set`은 JSON 직렬화되지 않으므로 배열로 응답하고 클라이언트에서 `new Set()`. 나를 차단한 사람은 포함되지 않는다(단방향).

<a id="chat-api-33-post-apimeetup-roomsroomidblocks"></a>
### CHAT-API-33 `POST /api/meetup-rooms/{roomId}/blocks` (제안) — 방 안에서 멤버 차단
- **현재 구현**: Server Action `blockMemberInRoom(roomId, blockedId)` in `src/services/go/groupChat.ts`
- **권한**: 로그인 사용자 (RLS INSERT `blocker_id = my_user_id()`)
- **요청**: path `roomId`; body `blockedId` (number, 필수)
- **응답**: `204`
- **오류**: `401` `MUST_LOGIN`. UPSERT 오류는 무시.
- **데이터**: `meetup_chat_blocks` UPSERT(`room_id,blocker_id,blocked_id` 중복 무시).
- **부수 효과**: 이 방에서만 상대 메시지를 클라이언트가 숨김. 전역 차단·1:1 채팅에는 영향 없음. 방 삭제 시 CASCADE로 함께 삭제.
- **Node 전환 메모**: 자기 자신 차단·비멤버 차단 검사 없음(현재 동작).

<a id="chat-api-34-delete-apimeetup-roomsroomidblocksblockedid"></a>
### CHAT-API-34 `DELETE /api/meetup-rooms/{roomId}/blocks/{blockedId}` (제안) — 방 안 차단 해제
- **현재 구현**: Server Action `unblockMemberInRoom(roomId, blockedId)` in `src/services/go/groupChat.ts`
- **권한**: 로그인 사용자 (RLS DELETE 본인 행)
- **요청**: path `roomId`, `blockedId` (number, 필수)
- **응답**: `204`
- **오류**: `401` `MUST_LOGIN`. DELETE 오류는 무시.
- **데이터**: `meetup_chat_blocks` DELETE.
- **부수 효과**: 없음.
- **Node 전환 메모**: 없음.

---

## 내부 함수 (엔드포인트로 노출하지 않음)

`src/services/go/groupChat.ts`는 파일 전체가 `"use server"`라 아래 함수도 Server Action으로 export되지만, 저장소 내 클라이언트 호출처는 없고 `go.ts`에서만 쓴다. 모두 **admin 클라이언트 + 인증 검사 없음**이다. Node 서버에서는 HTTP 엔드포인트로 만들지 말고 내부 서비스 함수로만 둔다.

| 함수 | 호출처 | 동작 |
| --- | --- | --- |
| `createRoomForMeetup(meetupPostId, endAtISO)` | CHAT-API-17 | `meetup_chat_rooms` INSERT(`expires_at=end_at+24h`), 오류 무시 |
| `endRoom(meetupPostId)` | CHAT-API-21, 23 | 시스템 메시지 `"모임이 종료되었습니다."` 후 방 DELETE, 오류 무시 |
| `postSystemMessage(roomId, content)` | `endRoom`, `postSystemMessageForMeetup` | 방→모임→호스트 조회 후 `meetup_chat_messages` INSERT(`type="system"`, `sender_id`=호스트), 오류 무시 |
| `postSystemMessageForMeetup(meetupPostId, content)` | CHAT-API-19, 20 | 모임으로 방을 찾아 `postSystemMessage` |

- [NEEDS CLARIFICATION: Next 16.2에서 클라이언트가 import하지 않는 `"use server"` export도 Server Action ID가 발급되어 외부 호출이 가능한지. 가능하다면 현재 인증 없이 admin 권한으로 시스템 메시지 작성·방 삭제가 노출된 상태]
- 결제 쪽(`src/services/payment/transaction.ts` 등)의 `postSystemMessage`는 이름만 같은 별도 함수(1:1 채팅용)다.
