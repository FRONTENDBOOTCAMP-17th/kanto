# 채팅·모임·AI 기능 명세

## 개요

게시글(중고거래·구인구직·렌트)을 매개로 두 사용자가 대화하는 **1:1 채팅**, 위치 기반 일회성 번개모임 **Kanto GO**와 모임별 **단체채팅**, 서비스 이용 안내를 답하는 **AI 고객센터 챗봇**을 제공한다.
메시지의 실시간 전달은 브라우저가 Supabase Realtime을 직접 구독해 처리하고, 서버(현재 Next Route Handler·Server Action, 전환 후 Node 서버)는 조회·쓰기·권한 판정·부수 효과(미읽음, 시스템 메시지, 알림)와 LLM 호출을 맡는다.
API 상세는 [채팅·모임·AI API](../api/chat.md), 공통 규칙은 [백엔드 공통 규칙](../00-공통규칙.md)을 따른다.

## 사용자 시나리오

1. **게시글에서 처음 채팅 걸기**
   - 주어진 상황: 로그인 사용자가 다른 사용자의 게시글 상세를 보고 있다.
   - 사용자가 할 때: 첫 메시지를 입력해 보낸다.
   - 그러면 결과: 같은 두 사용자·같은 게시글의 방이 있으면 재사용하고, 없으면 새 방을 만든 뒤 메시지를 저장한다.
   - 인수 기준: 응답에 `chatId`와 저장된 메시지가 온다. 수신자 쪽 미읽음이 1 증가하고 방의 마지막 메시지 미리보기가 갱신된다. 어느 한쪽이라도 상대를 차단했다면 403으로 거부된다.

2. **1:1 채팅방에서 대화하기**
   - 주어진 상황: 두 참여자가 채팅방을 열고 있다.
   - 사용자가 할 때: 한쪽이 메시지를 보낸다.
   - 그러면 결과: 메시지가 저장되고, 상대 화면에는 Realtime으로 즉시 표시된다. 상대가 방을 나간 상태였다면 다시 목록에 나타난다.
   - 인수 기준: 상대가 정지 중(`suspended_until` 미래)이거나 차단 관계면 403. 비참여자는 방을 찾을 수 없어 404.

3. **응답이 끊긴 전송 복구**
   - 주어진 상황: 메시지 전송 요청에 응답이 오지 않았다.
   - 사용자가 할 때: 클라이언트가 같은 내용·전송 시각 이후의 내 메시지를 조회한다.
   - 그러면 결과: 이미 저장된 메시지가 있으면 그 id를 받아 중복 전송하지 않는다.
   - 인수 기준: 화면에 이미 있는 같은 내용의 메시지 id(`excludeIds`)는 결과에서 제외된다.

4. **채팅 목록과 읽음 처리**
   - 주어진 상황: 로그인 사용자가 채팅 위젯을 연다.
   - 사용자가 할 때: 목록을 보고 한 방에 들어간다.
   - 그러면 결과: 내가 나가지 않은 방만 최근 메시지 순으로 보이고, 방에 들어가면 상대 메시지가 읽음 처리되고 내 미읽음이 0이 된다.
   - 인수 기준: 읽음 처리 후 상대 화면의 읽음 표시가 Realtime으로 바뀐다.

5. **1:1 채팅방 나가기**
   - 주어진 상황: 참여자가 방 헤더에서 나가기를 누른다.
   - 그러면 결과: 내 목록에서 방이 사라진다. 메시지는 지워지지 않으며, 상대가 새 메시지를 보내면 방이 다시 나타난다.

6. **번개모임 만들기**
   - 주어진 상황: 로그인 사용자가 지도에서 위치를 고르고 모임 정보를 입력한다.
   - 사용자가 할 때: 생성한다.
   - 그러면 결과: 모임 글(`post_type=meetup`)과 모임 상세가 저장되고, 종료 시각 + 24시간까지 유지되는 단체채팅방이 만들어진다.
   - 인수 기준: 날짜·시각은 마닐라 현지 시각(+08:00)으로 해석된다. 생성 즉시 다른 사용자 지도에 핀이 나타난다(Realtime).

7. **모임 참여·취소**
   - 주어진 상황: 로그인 사용자가 진행 중인 모임 상세를 본다.
   - 사용자가 할 때: 참여하거나, 참여 후 취소한다.
   - 그러면 결과: 참여 시 단체채팅에 "○○님이 참여했습니다." 시스템 메시지가 올라가고 호스트에게 알림이 간다. 취소 시 "○○님이 나갔습니다."가 올라간다.
   - 인수 기준: 한 번 취소한 모임에는 다시 참여할 수 없다(409 `REENTRY_FORBIDDEN`). 시작 시각이 지난 뒤에는 취소할 수 없다(409 `CANCEL_AFTER_START`). 이미 참여 중이면 참여 요청은 아무 변화 없이 성공한다.

8. **모임 종료**
   - 주어진 상황: 호스트(또는 관리자)가 모임을 끝낸다.
   - 그러면 결과: 모임 글이 비활성화되어 지도에서 사라지고, 단체채팅방이 삭제된다.
   - 인수 기준: 호스트가 아닌 사용자는 403 `NOT_HOST`. 관리자는 호스트 검사 없이 강제 종료할 수 있다.

9. **단체채팅**
   - 주어진 상황: 호스트 또는 참여 중인 멤버가 단체채팅방을 연다.
   - 사용자가 할 때: 메시지를 보내거나, 특정 멤버를 이 방에서만 차단한다.
   - 그러면 결과: 멤버에게 Realtime으로 메시지가 전달된다. 차단한 멤버(전역 차단 포함)의 메시지는 내 화면에서 숨겨진다.
   - 인수 기준: 멤버가 아니면 방·메시지를 볼 수 없고 메시지를 보낼 수 없다. 방이 만료(`expires_at` 경과)되면 조회 시 삭제되고 없는 방으로 취급된다.

10. **AI 챗봇에게 질문하기**
    - 주어진 상황: 누구나(비로그인 포함) 챗봇 창을 연다.
    - 사용자가 할 때: 질문을 보낸다.
    - 그러면 결과: 지식 베이스에서 질문과 관련된 섹션을 골라 프롬프트를 만들고, LLM 답변이 SSE로 조각조각 표시된다.
    - 인수 기준: 같은 IP에서 60초 안에 10회를 넘기면 429. LLM이 모두 실패해도 스트림은 사과 문구와 `[DONE]`으로 정상 종료된다.

## 기능 요구사항

### 1:1 채팅
- **FR-CHAT-01** 시스템은 채팅방 id(암호화 토큰 또는 숫자)로 방 정보, 최신 메시지 50개, 상대 프로필, 연결된 게시글의 제목·유형·판매자·가격·예약/판매 상태를 반환해야 한다. 참여자가 아니면 404를 반환해야 한다. ([CHAT-API-01](../api/chat.md#chat-api-01-get-apichatid))
- **FR-CHAT-02** 시스템은 결제 메시지(`type=payment`)에 연결된 거래(`transactions`) 정보를 메시지에 붙여 반환해야 한다. ([CHAT-API-01](../api/chat.md#chat-api-01-get-apichatid), [CHAT-API-04](../api/chat.md#chat-api-04-get-apichatchatidmessages))
- **FR-CHAT-03** 시스템은 내가 참여하고 나가지 않은 1:1 채팅방 목록을 마지막 메시지 시각 내림차순으로 반환해야 한다. ([CHAT-API-02](../api/chat.md#chat-api-02-get-apichatlist))
- **FR-CHAT-04** 시스템은 `before` 시각 이전 메시지를 50개 단위로 반환해야 한다(커서 페이지네이션). ([CHAT-API-04](../api/chat.md#chat-api-04-get-apichatchatidmessages))
- **FR-CHAT-05** 시스템은 메시지 전송 전에 상대의 정지 여부와 양방향 차단 여부를 확인하고, 해당하면 거부해야 한다. ([CHAT-API-05](../api/chat.md#chat-api-05-post-apichatchatidmessages))
- **FR-CHAT-06** 시스템은 메시지 저장 후 수신자 미읽음 +1, 방의 `last_message_at`/`last_message_content` 갱신, 나간 참여자의 `*_left` 복구를 수행해야 한다. ([CHAT-API-05](../api/chat.md#chat-api-05-post-apichatchatidmessages))
- **FR-CHAT-07** 시스템은 같은 내용·기준 시각 이후·제외 id를 조건으로 이미 저장된 내 메시지를 찾아 반환해야 한다. ([CHAT-API-06](../api/chat.md#chat-api-06-post-apichatchatidmessageslookup), [CHAT-API-29](../api/chat.md#chat-api-29-post-apimeetup-roomsroomidmessageslookup))
- **FR-CHAT-08** 시스템은 (두 사용자, 게시글) 조합의 방이 있으면 재사용하고 없으면 생성한 뒤 첫 메시지를 저장해야 하며, 차단 관계면 거부해야 한다. ([CHAT-API-07](../api/chat.md#chat-api-07-post-apichat))
- **FR-CHAT-09** 시스템은 방 진입 시 상대가 보낸 미읽음 메시지를 읽음으로 바꾸고 내 미읽음 카운터를 0으로 만들어야 한다. ([CHAT-API-08](../api/chat.md#chat-api-08-post-apichatchatidread))
- **FR-CHAT-10** 시스템은 나가기 요청 시 내 슬롯의 `*_left`만 true로 바꿔야 하며 메시지·방을 삭제하지 않아야 한다. ([CHAT-API-09](../api/chat.md#chat-api-09-post-apichatchatidleave))
- **FR-CHAT-11** 시스템은 상대와의 차단 관계(양방향 여부, 내가 차단했는지)와 정지 여부를 조회할 수 있어야 한다. ([CHAT-API-10](../api/chat.md#chat-api-10-get-apiuserspartneridsuspended), [CHAT-API-11](../api/chat.md#chat-api-11-get-apiuserspartneridblocked), [CHAT-API-12](../api/chat.md#chat-api-12-get-apiuserspartneridblock-state))

### Kanto GO 번개모임
- **FR-CHAT-12** 시스템은 종료 시각이 지나지 않은 활성 모임을 시작 시각 오름차순으로, 선택적 offset/limit 범위로 반환해야 한다. 참여 인원은 `joined` 상태만 센다. ([CHAT-API-13](../api/chat.md#chat-api-13-get-apimeetups))
- **FR-CHAT-13** 시스템은 내가 `joined` 상태인 모임 id 목록과 특정 모임에 대한 내 상태(`joined`/`cancelled`/`none`)를 반환해야 한다. ([CHAT-API-14](../api/chat.md#chat-api-14-get-apimemeetupsjoined), [CHAT-API-18](../api/chat.md#chat-api-18-get-apimeetupspostidmy-status))
- **FR-CHAT-14** 시스템은 모임 id 또는 암호화 토큰으로 모임 상세와 참여자 목록을 반환해야 한다. ([CHAT-API-15](../api/chat.md#chat-api-15-get-apimeetupspostid), [CHAT-API-16](../api/chat.md#chat-api-16-get-apimeetupsby-tokentoken))
- **FR-CHAT-15** 시스템은 모임 생성 시 `posts`(meetup)·`meetups` 행을 만들고, 마닐라 현지 날짜·시각을 UTC ISO로 변환하고, 만료 시각이 종료 + 24시간인 단체채팅방을 만들어야 한다. ([CHAT-API-17](../api/chat.md#chat-api-17-post-apimeetups))
- **FR-CHAT-16** 시스템은 모임 참여 시 이전 취소 기록이 있으면 거부하고, 참여 후 단체채팅 시스템 메시지와 호스트 알림(`common_notifications`, `type=meetup`)을 남겨야 한다. ([CHAT-API-19](../api/chat.md#chat-api-19-post-apimeetupspostidjoin))
- **FR-CHAT-17** 시스템은 모임 시작 이후의 참여 취소를 거부하고, 취소 시 상태를 `cancelled`로 바꾸고 시스템 메시지를 남겨야 한다. ([CHAT-API-20](../api/chat.md#chat-api-20-delete-apimeetupspostidjoin))
- **FR-CHAT-18** 시스템은 호스트의 종료 요청 시 모임 글을 `inactive`로 바꾸고, 종료 시스템 메시지를 남긴 뒤 단체채팅방을 삭제해야 한다. 호스트가 아니면 거부해야 한다. ([CHAT-API-21](../api/chat.md#chat-api-21-post-apimeetupspostidend))
- **FR-CHAT-19** 시스템은 관리자에게 전체 모임 목록(상태 `active`/`upcoming`/`ended`, 참여자, 신고 건수)을 제공하고, 호스트 검사 없이 강제 종료할 수 있게 해야 한다. ([CHAT-API-22](../api/chat.md#chat-api-22-get-apiadminmeetups), [CHAT-API-23](../api/chat.md#chat-api-23-post-apiadminmeetupspostidforce-end))

### 모임 단체채팅
- **FR-CHAT-20** 시스템은 멤버에게만 모임의 단체채팅방을 반환해야 하며, 만료된 방은 조회 시 삭제하고 없는 것으로 응답해야 한다. ([CHAT-API-24](../api/chat.md#chat-api-24-get-apimeetupspostidroom))
- **FR-CHAT-21** 시스템은 호스트를 첫 항목으로 하는 멤버 목록을 사용자 id 토큰과 함께 반환해야 한다. ([CHAT-API-25](../api/chat.md#chat-api-25-get-apimeetupspostidmembers))
- **FR-CHAT-22** 시스템은 내 활성·미만료 단체채팅방 목록을 멤버 수, 마지막 메시지, 미읽음 수(내가 보내지 않았고 마지막 읽은 시각 이후)와 함께 반환해야 한다. ([CHAT-API-26](../api/chat.md#chat-api-26-get-apimemeetup-rooms))
- **FR-CHAT-23** 시스템은 멤버에게 단체채팅 메시지를 50개 단위 커서로 반환하고, 멤버의 텍스트 메시지 전송을 저장해야 한다. ([CHAT-API-27](../api/chat.md#chat-api-27-get-apimeetup-roomsroomidmessages), [CHAT-API-28](../api/chat.md#chat-api-28-post-apimeetup-roomsroomidmessages))
- **FR-CHAT-24** 시스템은 방별 내 마지막 읽은 시각을 저장·조회해야 한다. ([CHAT-API-30](../api/chat.md#chat-api-30-post-apimeetup-roomsroomidread), [CHAT-API-31](../api/chat.md#chat-api-31-get-apimeetup-roomsroomidread))
- **FR-CHAT-25** 시스템은 방 단위 차단을 추가·해제하고, 전역 차단과 방 차단을 합친 차단 대상 id 목록을 반환해야 한다. ([CHAT-API-32](../api/chat.md#chat-api-32-get-apimeetup-roomsroomidblocks), [CHAT-API-33](../api/chat.md#chat-api-33-post-apimeetup-roomsroomidblocks), [CHAT-API-34](../api/chat.md#chat-api-34-delete-apimeetup-roomsroomidblocksblockedid))
- **FR-CHAT-26** 시스템은 시스템 메시지(`type=system`, 발신자=호스트)를 서비스 롤로만 작성해야 하며, 이 기능을 외부 엔드포인트로 노출하지 않아야 한다. ([내부 함수](../api/chat.md#내부-함수-엔드포인트로-노출하지-않음))

### AI 챗봇
- **FR-CHAT-27** 시스템은 대화 이력의 마지막 10개만 사용하고, 지식 베이스의 서문·항상 포함 섹션 3개·질문 관련 상위 3개 섹션으로 시스템 프롬프트를 구성해야 한다. ([CHAT-API-03](../api/chat.md#chat-api-03-post-apiaichat))
- **FR-CHAT-28** 시스템은 Gemini(`gemini-2.5-flash`) → Groq(`llama-3.3-70b-versatile`) → Cerebras(`llama-3.3-70b`) 순으로 폴백하며, Gemini 503/429 오류는 대기 후 최대 3회까지 재시도해야 한다. ([CHAT-API-03](../api/chat.md#chat-api-03-post-apiaichat))
- **FR-CHAT-29** 시스템은 답변을 `data: {"delta": "..."}` 이벤트의 SSE로 스트리밍하고 `data: [DONE]`으로 끝내야 하며, 최종 실패 시에도 사과 문구 후 `[DONE]`으로 끝내야 한다. ([CHAT-API-03](../api/chat.md#chat-api-03-post-apiaichat))
- **FR-CHAT-30** 시스템은 IP별 60초 슬라이딩 윈도우 10회 요청 한도를 `rate_limit_events`(scope `ai_chat`)로 적용하고 초과 시 429를 반환해야 한다. ([CHAT-API-03](../api/chat.md#chat-api-03-post-apiaichat))

## 비기능 요구사항

### 권한·RLS (현재 구현 기준)
- 대부분의 권한 판정은 **사용자 JWT를 실은 Supabase 클라이언트 + RLS**가 한다. Node 서버는 서비스 롤로 바꾸지 말고 사용자 토큰 클라이언트를 유지해야 같은 보안 수준이 된다.

| 테이블 | 정책 요약 |
| --- | --- |
| `chats` | 참여자(`user_id_1`/`user_id_2` = `my_user_id()`)만 SELECT/INSERT/UPDATE |
| `messages` | 소속 방 참여자만 SELECT/UPDATE, INSERT는 `sender_id = my_user_id()` + 참여자 |
| `user_blocks` | 본인(`blocker_id`) 행만 SELECT/INSERT/DELETE → 상대가 나를 차단했는지는 서비스 롤로만 확인 가능 |
| `meetups` | SELECT 공개, INSERT/UPDATE/DELETE 호스트만 |
| `meetup_participants` | SELECT 공개, INSERT/UPDATE 본인(`auth.uid()` → `users.id` 직접 매핑) |
| `meetup_chat_rooms` | 멤버만 SELECT. 쓰기 정책 없음 → 생성·삭제는 서비스 롤 |
| `meetup_chat_messages` | 멤버만 SELECT, INSERT는 본인 발신 + 멤버 |
| `meetup_chat_reads`, `meetup_chat_blocks` | 본인 행만 |
| `rate_limit_events` | 정책 없음(서비스 롤 전용) |
| `posts` | 활성 글 또는 본인 글만 SELECT → 종료(`inactive`)된 모임 상세는 호스트 외 조회 불가 |

- 서비스 롤(RLS 우회)을 쓰는 곳: 차단 관계 조회(`isBlockedPair`, `hasBlockedUser`), 단체채팅방 생성·삭제·만료 정리, 시스템 메시지, 모임 참여 알림, 관리자 모임 조회·강제 종료, AI 요청 한도 기록.
- SECURITY DEFINER RPC: `increment_unread`, `mark_chat_read`, `set_chat_active`(클라이언트 직접 호출), `is_meetup_chat_member`(RLS 내부).
- 관리자: `requireAdmin()` — `users.role` ∈ {`admin`, `super_admin`}.

### 차단·정지 규칙
- 1:1 전송(CHAT-API-05): 상대 정지 + 양방향 전역 차단 검사. 방 생성+첫 전송(CHAT-API-07): 양방향 차단만 검사, 정지 검사 없음.
- 단체채팅: 서버는 차단을 적용하지 않는다. 전역 차단(내가 차단한 사람) ∪ 방 차단을 클라이언트가 받아 해당 발신자 메시지를 화면에서 숨긴다. 정지 사용자 전송 차단 없음.
- 차단 생성·해제(전역)는 AUTH 도메인(AUTH-API-14/15) 소관.

### 요청 한도
- AI 챗봇만 서버 요청 한도가 있다: IP 기준 60초 10회, `rate_limit_events` lazy delete + pg_cron `rate-limit-events-cleanup`(매시) 백스톱. 확인→기록이 원자적이지 않다.
- 1:1·단체채팅 메시지 전송에는 서버 요청 한도가 없다. 도배 방지는 클라이언트 훅(`useSpamPrevention`, `docs/설계/chat-system.md`)에서만 한다.

### 실시간 (Node 서버 범위 밖)
- 메시지 수신, 읽음 표시, 거래 상태 변경, 채팅 목록 갱신, 온라인 Presence, 모임 핀/정원, 단체채팅 메시지, 방 삭제 반영은 모두 **브라우저가 Supabase Realtime을 직접 구독**한다(채널 목록은 [API 문서 공통 사항](../api/chat.md#채팅모임ai-api) 표). Node 서버는 이를 중계하지 않으며, DB에 쓰기만 하면 Realtime이 전파한다.
- 클라이언트가 직접 쓰는 것도 남는다: 수신 메시지 `messages.is_read=true` UPDATE, RPC `set_chat_active`(현재 no-op).
- 서버 쓰기 순서가 Realtime 이벤트 순서를 결정한다(예: 모임 종료 시 시스템 메시지 INSERT → 방 DELETE).

### 데이터 수명
- 단체채팅방 `expires_at = end_at + 24h`. 만료 방은 조회(CHAT-API-24, 26) 시 lazy delete, pg_cron `meetup-chat-cleanup`(매시 정각) 백스톱. 방 삭제 시 메시지·읽음·방 차단은 `ON DELETE CASCADE`.
- 1:1 채팅은 나가기 후에도 데이터를 보존한다.

### 성능
- 메시지 페이지 크기 50(1:1·단체 동일), 커서는 `created_at`. 인덱스 `idx_mcm_room_created(room_id, created_at DESC)`.
- CHAT-API-02(채팅 목록)는 페이지네이션이 없고, `chats` Realtime 이벤트마다 재호출된다.
- CHAT-API-26(내 단체방 목록)은 대상 방의 모든 메시지를 읽어 JS로 미읽음을 센다. 새 메시지 Realtime 이벤트마다(400ms 디바운스) 호출된다.
- AI 챗봇은 LLM 스트리밍 동안 연결을 유지한다(Gemini 재시도 대기 최대 1.5s+3s 포함). 서버리스 실행 시간 비용이 큰 지점이다. 지식 베이스(`knowledge.md`, 약 46KB)는 프로세스 시작 시 한 번 읽는다.
- 쓰기 흐름(메시지 전송, 모임 생성)은 여러 쿼리를 트랜잭션 없이 순차 실행한다.

### 국제화
- 시스템 메시지·알림 문구는 서버에서 한국어로 고정된다(`next-intl` 미사용). AI 챗봇 응답 언어는 프롬프트 지침으로 입력 언어를 따른다.

## 미확인 사항

- [NEEDS CLARIFICATION: `chats`/`messages`/`transactions`의 Realtime publication 등록이 마이그레이션에 없음 — 대시보드에서 등록했는지 확인 필요]
- [NEEDS CLARIFICATION: `chats`에 (두 사용자, `post_id`) 유니크 제약이 있는지. 없으면 동시 요청 시 방 중복 생성 가능]
- [NEEDS CLARIFICATION: `mark_chat_read`가 참여 여부 검사 없이 SECURITY DEFINER로 동작 — Node에서 참여자 검사를 추가할지]
- [NEEDS CLARIFICATION: Next 16.2에서 클라이언트가 import하지 않는 `"use server"` export(`createRoomForMeetup`, `endRoom`, `postSystemMessage`, `postSystemMessageForMeetup`)가 외부에서 호출 가능한지 — 가능하면 인증 없는 admin 권한 작업이 노출된 상태]
- [NEEDS CLARIFICATION: 프로덕션에서 Server Action이 throw한 `Error.message`가 클라이언트에 그대로 전달되는지(`REENTRY_FORBIDDEN`, `CANCEL_AFTER_START`, 전송 실패 문구 분기가 실제로 동작하는지)]
- [NEEDS CLARIFICATION: 모임 참여 시 정원(`max_participants`)·종료/시작 여부·호스트 본인 참여를 서버에서 검사할지 — 현재는 클라이언트 버튼 비활성화로만 막음]
- [NEEDS CLARIFICATION: 모임 생성 입력 검증(시작<종료, 정원 범위, 자정 넘김) 추가 여부와, 정지 사용자의 모임 생성·단체채팅 전송 차단 여부]
- [NEEDS CLARIFICATION: `hostEndMeetup`/`adminForceEndMeetup`의 `meetups` 무변경 UPDATE가 Realtime UPDATE 이벤트 발생 목적인지]
- [NEEDS CLARIFICATION: `posts` INSERT 트리거 `notify_on_new_post`가 `post_type=meetup` 글에도 관심 알림을 보내는지]
- [NEEDS CLARIFICATION: 관리자 강제 종료를 `audit_logs`에 기록할지]
- [NEEDS CLARIFICATION: `checkUserSuspendedAction`(호출처 없음)을 이전할지 삭제할지]
- [NEEDS CLARIFICATION: `getRoomByMeetup`·`getMeetupByToken`의 `null` 응답을 Node에서 404로 바꿀지, `getMyMeetupStatus`의 문자열 단독 응답을 객체로 감쌀지]
- [NEEDS CLARIFICATION: AI 챗봇 설계 문서(`docs/설계/AI챗봇_설계문서.md`)는 "IP 분당 10회, 시간당 50회 / Upstash Redis"로 적혀 있으나 코드는 분당 10회만 Supabase 테이블로 구현 — 시간당 한도 필요 여부]
- [NEEDS CLARIFICATION: AI 챗봇 입력 검증(메시지 길이·개수·role 값) 추가 여부. 현재는 클라이언트가 보낸 `assistant` 이력도 그대로 프롬프트에 들어감]
- [NEEDS CLARIFICATION: AWS 로드밸런서 뒤에서 AI 요청 한도용 IP를 어떤 헤더·신뢰 홉으로 판정할지]
