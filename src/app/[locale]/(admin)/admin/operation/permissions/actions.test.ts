// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// 권한 관리 Server Action은 서비스 롤 키로 users.role 등을 바꾼다.
// Server Action은 외부에서 직접 호출할 수 있으므로, super_admin이 아니면 DB에 닿기 전에 막혀야 한다.

const state = vi.hoisted(() => ({
  adminClientCreated: 0,
  currentUser: null as { id: number; role: string } | null,
  auditLogs: [] as Array<{ actorId: number; action: string }>,
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.mock("@/services/user/user", () => ({
  requireSuperAdmin: async () => {
    if (!state.currentUser) throw new Error("UNAUTHORIZED");
    if (state.currentUser.role !== "super_admin") throw new Error("FORBIDDEN");
    return state.currentUser;
  },
}));

vi.mock("@/services/admin/auditLog", () => ({
  insertAuditLog: async (actor: { id: number }, action: string) => {
    state.auditLogs.push({ actorId: actor.id, action });
  },
}));

vi.mock("@/utils/supabase/admin", () => ({
  createAdminClient: () => {
    state.adminClientCreated += 1;
    return createFakeDb();
  },
}));

import * as actions from "./actions";

// ==================== 준비: 가짜 DB와 호출할 액션 목록 ====================

function createFakeDb() {
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "in", "order", "or", "limit", "update", "eq", "insert", "delete"]) {
    builder[method] = () => builder;
  }
  builder.single = () => Promise.resolve({ data: null, error: null });
  builder.then = (resolve: (value: unknown) => unknown) => resolve({ data: [], error: null });
  return { from: () => builder };
}

const callEveryAction: Array<[string, () => Promise<unknown>]> = [
  ["getAdmins", () => actions.getAdmins()],
  ["getTeams", () => actions.getTeams()],
  ["searchUsers", () => actions.searchUsers("kim")],
  ["promoteToAdmin", () => actions.promoteToAdmin(2, null)],
  ["revokeAdmin", () => actions.revokeAdmin(2)],
  ["createTeam", () => actions.createTeam("운영팀")],
  ["deleteTeam", () => actions.deleteTeam(1)],
  ["setTeamPermissions", () => actions.setTeamPermissions(1, ["delete_post"])],
  ["assignTeam", () => actions.assignTeam(2, 1)],
  ["setAdminRole", () => actions.setAdminRole(2, "super_admin")],
];

beforeEach(() => {
  state.adminClientCreated = 0;
  state.currentUser = null;
  state.auditLogs = [];
});

// ==================== 검증: super_admin이 아닌 호출 차단 ====================

describe("권한 관리 액션 접근 제어", () => {
  it("모든 액션을 검사한다", () => {
    const exported = Object.keys(actions).filter(
      (name) => typeof (actions as Record<string, unknown>)[name] === "function",
    );
    expect(callEveryAction.map(([name]) => name).sort()).toEqual(exported.sort());
  });

  it.each(callEveryAction)("비로그인이면 %s가 DB에 닿기 전에 거부된다", async (_name, call) => {
    await expect(call()).rejects.toThrow("UNAUTHORIZED");
    expect(state.adminClientCreated).toBe(0);
  });

  it.each(callEveryAction)("일반 admin이면 %s가 DB에 닿기 전에 거부된다", async (_name, call) => {
    state.currentUser = { id: 7, role: "admin" };
    await expect(call()).rejects.toThrow("FORBIDDEN");
    expect(state.adminClientCreated).toBe(0);
  });
});

// ==================== 검증: super_admin 호출과 감사 로그 ====================

describe("super_admin 호출", () => {
  it.each(callEveryAction)("super_admin이면 %s가 실행된다", async (_name, call) => {
    state.currentUser = { id: 1, role: "super_admin" };
    await expect(call()).resolves.not.toThrow();
  });

  it("관리자 승격·해제는 호출한 super_admin을 감사 로그 주체로 남긴다", async () => {
    state.currentUser = { id: 1, role: "super_admin" };
    await actions.promoteToAdmin(2, null);
    await actions.revokeAdmin(2);
    expect(state.auditLogs).toEqual([
      { actorId: 1, action: "promote_admin" },
      { actorId: 1, action: "revoke_admin" },
    ]);
  });
});
