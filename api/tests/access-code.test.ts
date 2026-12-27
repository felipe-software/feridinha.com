import { afterEach, describe, expect, test } from "bun:test";
import env, { envSchema } from "@/config/env";
import { DEMO_USER_NAME } from "@/services/accessCode";
import database from "@/services/database";
import { deleteTestUser } from "./helpers";
import { baseURL } from "./setup";

const CODE = "k7m2p9q4r8t3v6w5x2y9z4a7b3c8d6e5";
const RENAMED_DEMO = "Deleted demo";
const initialCode = env.APP_ACCESS_CODE;

const enter = (body: unknown) =>
    fetch(`${baseURL}/login/app/code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

afterEach(async () => {
    env.APP_ACCESS_CODE = initialCode;
    const demoUsers = await database.user.findMany({ where: { name: { in: [DEMO_USER_NAME, RENAMED_DEMO] } } });
    for (const { id } of demoUsers) await deleteTestUser(id);
});

describe("POST /login/app/code", () => {
    const enterDemo = async (code: string) => {
        const response = await enter({ code });
        expect(response.status).toBe(200);
        const { data } = (await response.json()) as { data: { token: string } };
        const validate = await fetch(`${baseURL}/login/validate`, {
            headers: { Authorization: `Bearer ${data.token}` },
        });
        const session = (await validate.json()) as { data: { id: string; name: string; role: string } };
        expect(session.data).toMatchObject({ name: DEMO_USER_NAME, role: "USER" });
        return session.data.id;
    };

    test("código certo entra na conta de demonstração, sempre a mesma", async () => {
        env.APP_ACCESS_CODE = CODE;
        expect(await enterDemo(CODE)).toBe(await enterDemo(` ${CODE}\n`));
    });

    test("cria outra conta de demonstração quando a anterior foi excluída", async () => {
        env.APP_ACCESS_CODE = CODE;
        const id = await enterDemo(CODE);
        await database.user.update({ where: { id }, data: { name: RENAMED_DEMO } });
        expect(await enterDemo(CODE)).not.toBe(id);
    });

    test("código errado responde 401", async () => {
        env.APP_ACCESS_CODE = CODE;
        const response = await enter({ code: CODE.toUpperCase() });
        expect(response.status).toBe(401);
        expect(((await response.json()) as { code: string }).code).toBe("access_code_invalid");
    });

    test("sem código configurado, nada entra responde 401", async () => {
        env.APP_ACCESS_CODE = undefined;
        expect((await enter({ code: CODE })).status).toBe(401);
        expect(await database.user.count({ where: { name: DEMO_USER_NAME } })).toBe(0);
    });

    test("corpo sem código responde 422", async () => {
        expect((await enter({})).status).toBe(422);
        expect((await enter({ code: "  " })).status).toBe(422);
    });
});

describe("APP_ACCESS_CODE", () => {
    const accessCode = envSchema.shape.APP_ACCESS_CODE;

    test("é opcional", () => {
        expect(accessCode.parse(undefined)).toBeUndefined();
        expect(accessCode.parse("")).toBeUndefined();
    });

    test("aceita só 32 ou mais letras e números", () => {
        expect(accessCode.parse(CODE)).toBe(CODE);
        expect(accessCode.safeParse(CODE.slice(1)).success).toBe(false);
        expect(accessCode.safeParse(`${CODE}-`).success).toBe(false);
    });
});
